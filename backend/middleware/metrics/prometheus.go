package middleware

import (
	"errors"
	"fmt"
	"github.com/Keith1039/zflights/utils"
	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"log"
	"net/http"
	"strconv"
)

var tracer = otel.Tracer("zflights-api")

var (
	httpRequestsTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "http_requests_total",
			Help: "Total number of HTTP requests",
		},
		[]string{"method", "path", "status"},
	)

	httpRequestsErrorCount = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "http_requests_errors",
			Help: "Total number of HTTP request errors",
		},
		[]string{"path", "status"},
	)

	httpUserRequestCount = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "http_requests_user_total",
			Help: "Total number of HTTP request by a given user",
		},
		[]string{"id"},
	)
)

func init() {
	prometheus.MustRegister(httpRequestsTotal)
	prometheus.MustRegister(httpRequestsErrorCount)
	prometheus.MustRegister(httpUserRequestCount)
}

func MetricsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		//start := time.Now()
		//
		//c.Next()
		//
		//duration := time.Since(start).Seconds()
		//status := strconv.Itoa(c.Writer.Status())
		//
		//httpRequestsTotal.WithLabelValues(c.Request.Method, c.FullPath(), status).Inc()
		//httpRequestDuration.WithLabelValues(c.Request.Method, c.FullPath()).Observe(duration)
		c.Next()
		path := c.Request.URL.Path
		status := c.Writer.Status()
		httpRequestsTotal.WithLabelValues(c.Request.Method, path, http.StatusText(status)).Inc()
		if status >= 400 && status <= 500 {
			httpRequestsErrorCount.WithLabelValues(path, http.StatusText(status)).Inc()
		}

	}
}

func RequestMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Extract user id
		val, ok := c.Get("id")
		if !ok {
			c.AbortWithError(500, errors.New("id not found"))
			return
		}
		id, ok := val.(int)
		if !ok {
			c.AbortWithError(500, errors.New("id not found"))
			return
		}
		httpUserRequestCount.WithLabelValues(strconv.Itoa(id)).Inc()

		// pretty print body
		prettyBody, err := utils.PrettyPrintReqBody(c)
		if err != nil {
			log.Println(err)
		}

		// make a span in the form of "METHOD PATH"
		ctx, span := tracer.Start(c.Request.Context(), fmt.Sprintf("%s %s", c.Request.Method, c.Request.URL.Path))
		defer span.End()
		span.SetAttributes(attribute.Int("id", id), attribute.String("params", c.Request.URL.RawQuery), attribute.String("body", prettyBody))
		c.Request = c.Request.WithContext(ctx)
		c.Next()
	}
}
