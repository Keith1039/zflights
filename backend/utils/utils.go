package utils

import (
	"bytes"
	"encoding/json"
	"github.com/gin-gonic/gin"
	"io"
)

func ObjToJsonString(value any) (string, error) {
	b, err := json.MarshalIndent(value, "", "  ")
	if err != nil {
		return "", err
	}
	return string(b), nil
}

func PrettyPrintReqBody(c *gin.Context) (string, error) {
	body := c.Request.Body
	// 1. Read the raw body bytes
	bodyBytes, err := io.ReadAll(body)
	if err != nil {
		return "", err
	}

	c.Request.Body = io.NopCloser(bytes.NewBuffer(bodyBytes))

	// 2. Format the JSON with 2-space indentation
	var prettyJSON bytes.Buffer
	if err = json.Indent(&prettyJSON, bodyBytes, "", "  "); err != nil {
		// Fallback to printing raw string if the body isn't valid JSON
		return "", err
	}

	return prettyJSON.String(), nil
}
