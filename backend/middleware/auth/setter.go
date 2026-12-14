package middleware

import (
	"github.com/gin-gonic/gin"
)

// SetIdMiddleware is middleware to support a specific behavior that auth will fulfill
// it will 100% be deleted later
func SetIdMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// set id field via middleware
		c.Set("id", 1)
		c.Next()

	}
}
