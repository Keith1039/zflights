package routes_test

import (
	"bytes"
	"context"
	"encoding/json"
	"github.com/Keith1039/foptimize/db"
	authMiddleware "github.com/Keith1039/zflights/middleware/auth"
	"github.com/Keith1039/zflights/routes"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"log"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
)

var client db.DatabaseClient

type dealResp struct {
	TraceId string           `json:"trace_id"`
	Deals   []routes.GeoDeal `json:"deals"`
}

func init() {
	gin.SetMode(gin.TestMode)
	var err error
	client, err = db.NewDatabaseClient(os.Getenv("DB_URL"))
	if err != nil {
		log.Fatal(err)
	}
}

func setupDealRouter() *gin.Engine {
	router := gin.Default()
	router.Use(authMiddleware.SetIdMiddleware())
	router.GET("/deals", routes.HandleGetDeals)

	router.GET("/deals/recommend", routes.HandleGetRecommendations)

	router.POST("/deals/add", routes.HandleAssociateDeal)

	router.POST("/deals/delete", routes.HandleDissociateDeal)
	return router
}

func Test_GET_deals(t *testing.T) {
	var res dealResp
	r := setupDealRouter()
	w := httptest.NewRecorder()
	req, _ := http.NewRequest("GET", "/deals", nil)
	r.ServeHTTP(w, req)
	mBytes := w.Body.Bytes()
	assert.Equal(t, 200, w.Code)
	err := json.Unmarshal(mBytes, &res)
	if err != nil {
		t.Fatal("Could not marshal body to expected response struct")
	}
}

func Test_GET_deals_recommend(t *testing.T) {
	var res dealResp
	r := setupDealRouter()
	w := httptest.NewRecorder()
	req, _ := http.NewRequest("GET", "/deals/recommend", nil)

	// should fail if we don't give parameters
	r.ServeHTTP(w, req)
	assert.Equal(t, 400, w.Code)

	// missing limit
	w = httptest.NewRecorder()
	req, _ = http.NewRequest("GET", "/deals/recommend", nil)
	q := req.URL.Query()
	q.Add("offset", "0")
	req.URL.RawQuery = q.Encode()
	r.ServeHTTP(w, req)
	assert.Equal(t, 400, w.Code)

	// offset has to be >=0
	w = httptest.NewRecorder()
	req, _ = http.NewRequest("GET", "/deals/recommend", nil)
	q = req.URL.Query()
	q.Add("limit", "1")
	q.Add("offset", "-1")
	req.URL.RawQuery = q.Encode()
	r.ServeHTTP(w, req)
	assert.Equal(t, 400, w.Code)

	// limit has to be >= 1
	w = httptest.NewRecorder()
	req, _ = http.NewRequest("GET", "/deals/recommend", nil)
	q = req.URL.Query()
	q.Add("limit", "0")
	q.Add("offset", "0")
	req.URL.RawQuery = q.Encode()
	r.ServeHTTP(w, req)
	assert.Equal(t, 400, w.Code)

	// both present
	w = httptest.NewRecorder()
	req, _ = http.NewRequest("GET", "/deals/recommend", nil)
	q = req.URL.Query()
	q.Add("limit", "1")
	q.Add("offset", "0")
	req.URL.RawQuery = q.Encode()
	r.ServeHTTP(w, req)
	assert.Equal(t, 200, w.Code)

	//offset missing
	w = httptest.NewRecorder()
	req, _ = http.NewRequest("GET", "/deals/recommend", nil)
	q = req.URL.Query()
	q.Add("limit", "1")
	req.URL.RawQuery = q.Encode()
	r.ServeHTTP(w, req)
	assert.Equal(t, 200, w.Code)
	err := json.Unmarshal(w.Body.Bytes(), &res)
	if err != nil {
		t.Fatal("Could not unmarshal body to expected response struct")
	}
	deals := res.Deals
	if len(deals) != 1 {
		t.Fatalf("Expected length of 1, got %d", len(deals))
	}

	//adding country
	w = httptest.NewRecorder()
	req, _ = http.NewRequest("GET", "/deals/recommend", nil)
	q = req.URL.Query()
	q.Add("limit", "1")
	user, err := client.GetUser(context.Background(), 2)
	if err != nil {
		t.Fatal(err)
	}
	q.Add("country", user.SubscribedCountries[0])
	req.URL.RawQuery = q.Encode()
	r.ServeHTTP(w, req)
	assert.Equal(t, 200, w.Code)
	err = json.Unmarshal(w.Body.Bytes(), &res)
	if err != nil {
		t.Fatal("Could not unmarshal body to expected response struct")
	}
	deals = res.Deals
	if len(deals) != 1 {
		t.Fatalf("Expected length of 1, got %d", len(deals))
	}
	if deals[0].Country != user.SubscribedCountries[0] {
		t.Log(deals[0].Country)
		t.Log(user.SubscribedCountries[0])
		t.Fatal("failed to ensure that countries in deals matched given country")
	}
}

func Test_POST_deals_adds(t *testing.T) {
	r := setupDealRouter()
	w := httptest.NewRecorder()

	req, _ := http.NewRequest("POST", "/deals/add", nil)
	r.ServeHTTP(w, req)
	assert.Equal(t, 400, w.Code)

	deals, err := client.GetNonUserDeals(context.Background(), 1, 1, 0)
	if err != nil || len(deals) == 0 {
		t.Fatal("Could not get deals")
	}

	m := map[string]int{
		"deal_id": deals[0].Id,
	}
	mBytes, err := json.Marshal(m)
	if err != nil {
		t.Fatal("Could not marshal body to map")
	}
	w = httptest.NewRecorder()
	req, _ = http.NewRequest("POST", "/deals/add", bytes.NewReader(mBytes))
	assert.Equal(t, 200, w.Code)
}

func Test_POST_deals_delete(t *testing.T) {
	r := setupDealRouter()
	w := httptest.NewRecorder()

	req, _ := http.NewRequest("POST", "/deals/delete", nil)
	r.ServeHTTP(w, req)
	assert.Equal(t, 400, w.Code)

	deals, err := client.GetUserDeals(context.Background(), 1)
	if err != nil || len(deals) == 0 {
		t.Fatal("Could not get deals")
	}

	m := map[string]int{
		"deal_id": deals[0].Id,
	}
	mBytes, err := json.Marshal(m)
	if err != nil {
		t.Fatal("Could not marshal body to map")
	}
	w = httptest.NewRecorder()
	req, _ = http.NewRequest("POST", "/deals/delete", bytes.NewReader(mBytes))
	assert.Equal(t, 200, w.Code)
}
