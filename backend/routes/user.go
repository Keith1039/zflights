package routes

import (
	"fmt"
	"github.com/gin-gonic/gin"
	"github.com/gin-gonic/gin/binding"
	"go.opentelemetry.io/otel/trace"
)

type generalConfig struct {
	Threshold           int      `json:"threshold" binding:"min=0,max=100"`
	InterestedCountries []string `json:"subscribed_countries" binding:"required"`
	DepartureAirports   []string `json:"relevant_airports" binding:"required,max=3"`
}

type emailConfig struct {
	Subscribed bool   `json:"subscribed"`
	BatchType  string `json:"batch_type" binding:"required"`
}

func HandleGetUser(c *gin.Context) {
	id := extractId(c)
	ctx := c.Request.Context()
	span := trace.SpanFromContext(ctx)
	defer span.End()
	traceId := span.SpanContext().TraceID().String()

	dbCtx, dbSpan := tracer.Start(ctx, "get-user")
	user, err := client.GetUser(dbCtx, id)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	c.JSON(200, gin.H{
		"trace_id": traceId,
		"user":     user,
	})
}

func HandleActivateUser(c *gin.Context) {
	id := extractId(c)
	ctx := c.Request.Context()
	span := trace.SpanFromContext(ctx)
	defer span.End()
	traceId := span.SpanContext().TraceID().String()

	dbCtx, dbSpan := tracer.Start(ctx, "get-user")
	user, err := client.GetUser(dbCtx, id)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	dbCtx, dbSpan = tracer.Start(ctx, "update-user")
	user.Activated = true
	err = client.UpdateUser(dbCtx, user)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	c.JSON(200, gin.H{
		"trace_id": traceId,
		"msg":      fmt.Sprintf("user of id %d successfully activated", user.Id),
	})
}

func HandleUpdateGeneralConfig(c *gin.Context) {
	id := extractId(c)
	ctx := c.Request.Context()
	span := trace.SpanFromContext(ctx)
	defer span.End()
	traceId := span.SpanContext().TraceID().String()

	_, bindSpan := tracer.Start(ctx, "bind-request")
	reqStruct := generalConfig{}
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

	dbCtx, dbSpan := tracer.Start(ctx, "get-user")
	user, err := client.GetUser(dbCtx, id)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	// modify
	user.Threshold = reqStruct.Threshold
	user.RelevantAirports = reqStruct.DepartureAirports
	user.SubscribedCountries = reqStruct.InterestedCountries

	dbCtx, dbSpan = tracer.Start(ctx, "update-user")
	err = client.UpdateUser(dbCtx, user)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	c.JSON(200, gin.H{
		"trace_id": traceId,
		"msg":      "successfully updated general settings",
	})
}

func HandleUpdateEmailConfig(c *gin.Context) {
	id := extractId(c)
	ctx := c.Request.Context()
	span := trace.SpanFromContext(ctx)
	defer span.End()
	traceId := span.SpanContext().TraceID().String()

	_, bindSpan := tracer.Start(ctx, "bind-request")
	reqStruct := emailConfig{}
	err := c.MustBindWith(&reqStruct, binding.JSON)
	if err != nil {
		recordErr(bindSpan, err)
		c.JSON(400, gin.H{
			"trace_id": traceId,
			"err":      err.Error(),
		})
		return
	}
	reportSuccessAndClose(bindSpan)

	dbCtx, dbSpan := tracer.Start(ctx, "get-user")
	user, err := client.GetUser(dbCtx, id)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	// update
	user.EmailConfig.Subscribed = reqStruct.Subscribed
	user.EmailConfig.BatchType = reqStruct.BatchType

	dbCtx, dbSpan = tracer.Start(ctx, "update-user")
	err = client.UpdateUser(dbCtx, user)
	if err != nil {
		recordErr(dbSpan, err)
		internalErrRespWithTrace(c, traceId)
		return
	}
	reportSuccessAndClose(dbSpan)

	c.JSON(200, gin.H{
		"trace_id": traceId,
		"msg":      "successfully updated email settings",
	})
}
