package main

import (
	"github.com/Keith1039/zflights/middleware/metrics"
	"github.com/Keith1039/zflights/routes"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	"log"
	"net/http"
	"time"
)

func main() {
	router := gin.Default()

	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	router.Use(middleware.MetricsMiddleware())

	// Expose metrics endpoint (separate from application routes)
	router.GET("/metrics", gin.WrapH(promhttp.Handler()))

	// temp routes
	router.GET("/user", routes.HandleGetUser)

	// deal routes
	router.GET("/deals", routes.HandleGetDeals)

	router.GET("/deals/recommend", routes.HandleGetRecommendations)

	router.POST("/deals/add", routes.HandleAssociateDeal)

	router.POST("/deals/delete", routes.HandleDissociateDeal)

	// user routes
	router.POST("/user/activate", routes.HandleActivateUser)
	router.POST("/settings/general/update", routes.HandleUpdateGeneralConfig)

	router.POST("/settings/email/update", routes.HandleUpdateEmailConfig)

	// Metrics server on a separate port
	go func() {
		metrics := http.NewServeMux()
		metrics.Handle("/metrics", promhttp.Handler())
		err := http.ListenAndServe(":2173", metrics)
		if err != nil {
			log.Fatal(err)
		}
	}()

	err := router.Run(":8080")
	if err != nil {
		log.Fatal(err)
	}
}
