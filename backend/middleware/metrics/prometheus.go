package middleware

import (
	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
	"net/http"
)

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
)

func init() {
	prometheus.MustRegister(httpRequestsTotal)
	prometheus.MustRegister(httpRequestsErrorCount)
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
