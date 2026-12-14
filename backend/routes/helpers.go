package routes

import (
	"github.com/gin-gonic/gin"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/codes"
	"go.opentelemetry.io/otel/trace"
	"net/http"
)

var tracer = otel.Tracer("zflights-api")

func recordErr(span trace.Span, err error) {
	span.RecordError(err)
	span.SetStatus(codes.Error, err.Error())
	span.SetAttributes(attribute.String("error", err.Error()))
	span.End()
}

func extractId(c *gin.Context) int {
	// Extract user id
	val, _ := c.Get("id")
	id := val.(int)
	return id
}

func internalErrRespWithTrace(c *gin.Context, traceId string) {
	c.JSON(500, gin.H{
		"trace_id": traceId,
		"err":      http.StatusText(500),
	})
}

func reportSuccessAndClose(span trace.Span) {
	span.SetStatus(codes.Ok, "OK")
	span.SetAttributes(attribute.String("msg", "completed successfully"))
	span.End()
}
