package routes

import (
	"fmt"
	"github.com/Keith1039/foptimize/schema"
	"github.com/Keith1039/zflights/geo"
	"github.com/gin-gonic/gin"
	"github.com/gin-gonic/gin/binding"
	"go.opentelemetry.io/otel/trace"
)

type GeoDeals struct {
	Deals []GeoDeal
}
type GeoDeal struct {
	Latlng [2]float64 `json:"latlng"`
	schema.Deal
}

func transformDealsToGeoDeals(deals []schema.Deal) []GeoDeal {
	// initially empty
	// we're doing best effort since some obscure city might be missing so append logic runs
	geoDeals := make([]GeoDeal, 0)
	for _, deal := range deals {
		latlng, err := geo.GetLatLng(deal.Country, deal.Name)
		if err != nil {
			fmt.Printf("Error getting latlng for country %s, skipping...\n", err)
			continue
		}
		geoDeals = append(geoDeals, GeoDeal{Latlng: latlng, Deal: deal})
	}
	return geoDeals
}

func HandleGetDeals(c *gin.Context) {
	// middleware ensures existence of id
	id := extractId(c)
	ctx := c.Request.Context()
	span := trace.SpanFromContext(ctx)
	defer span.End()
	traceId := span.SpanContext().TraceID().String()

	dbCtx, dbSpan := tracer.Start(ctx, "get-deals")
	deals, err := client.GetUserDeals(dbCtx, id)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	c.JSON(200, gin.H{
		"trace_id": traceId,
		"deals":    transformDealsToGeoDeals(deals),
	})
}

type paginatedReq struct {
	Limit   int    `form:"limit" binding:"required,min=1"`
	Offset  int    `form:"offset,default=0" binding:"gte=0"`
	Country string `form:"country"`
}

func HandleGetRecommendations(c *gin.Context) {
	// middleware ensures existence of id
	id := extractId(c)
	ctx := c.Request.Context()
	span := trace.SpanFromContext(ctx)
	defer span.End()
	traceId := span.SpanContext().TraceID().String()
	var deals []schema.Deal

	_, bindSpan := tracer.Start(ctx, "bind-request")
	reqStruct := paginatedReq{}
	err := c.ShouldBindWith(&reqStruct, binding.Query)
	if err != nil {
		recordErr(bindSpan, err)
		c.JSON(400, gin.H{
			"trace_id": traceId,
			"err":      err.Error(),
		})
		return
	}
	reportSuccessAndClose(bindSpan)

	dbCtx, dbSpan := tracer.Start(ctx, "get-non-user-deals")
	if reqStruct.Country == "" {
		deals, err = client.GetNonUserDeals(dbCtx, id, reqStruct.Limit, reqStruct.Offset)
	} else {
		deals, err = client.GetNonUserDealsForCountry(dbCtx, id, reqStruct.Limit, reqStruct.Offset, reqStruct.Country)
	}
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	c.JSON(200, gin.H{
		"trace_id": traceId,
		"deals":    transformDealsToGeoDeals(deals),
	})
}

type associateDealStruct struct {
	DealId int `json:"deal_id" binding:"required"`
}

func HandleAssociateDeal(c *gin.Context) {
	// middleware ensures existence of id
	id := extractId(c)
	ctx := c.Request.Context()
	span := trace.SpanFromContext(ctx)
	defer span.End()
	traceId := span.SpanContext().TraceID().String()

	_, bindSpan := tracer.Start(ctx, "bind-request")
	reqStruct := associateDealStruct{}
	err := c.ShouldBindWith(&reqStruct, binding.JSON)
	if err != nil {
		recordErr(bindSpan, err)
		c.JSON(400, gin.H{
			"trace_id": traceId,
			"err":      err.Error(),
		})
		return
	}
	reportSuccessAndClose(bindSpan)

	dbCtx, dbSpan := tracer.Start(ctx, "map-user-and-deal")
	err = client.MapUserAndDeal(dbCtx, client.GetConn(), id, reqStruct.DealId)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	c.JSON(200, gin.H{
		"trace_id": traceId,
		"msg":      fmt.Sprintf("deal with id '%d' now associated with user of id '%d'", reqStruct.DealId, id),
	})
}

type dissociateDealStruct struct {
	associateDealStruct
}

func HandleDissociateDeal(c *gin.Context) {
	// middleware ensures existence of id
	id := extractId(c)
	ctx := c.Request.Context()
	span := trace.SpanFromContext(ctx)
	defer span.End()
	traceId := span.SpanContext().TraceID().String()

	_, bindSpan := tracer.Start(ctx, "bind-request")
	reqStruct := dissociateDealStruct{}
	err := c.ShouldBindWith(&reqStruct, binding.JSON)
	if err != nil {
		recordErr(bindSpan, err)
		c.JSON(400, gin.H{
			"trace_id": traceId,
			"err":      err.Error(),
		})
		return
	}
	reportSuccessAndClose(bindSpan)

	dbCtx, dbSpan := tracer.Start(ctx, "remove-deal-association")
	err = client.RemoveDealAssociation(dbCtx, id, reqStruct.DealId)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	c.JSON(200, gin.H{
		"trace_id": traceId,
		"msg":      fmt.Sprintf("deal with id '%d' no longer associated with user of id '%d'", reqStruct.DealId, id),
	})
}
