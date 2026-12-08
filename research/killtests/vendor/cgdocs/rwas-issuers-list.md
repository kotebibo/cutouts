> ## Documentation Index
> Fetch the complete documentation index at: https://docs.coingecko.com/llms.txt
> Use this file to discover all available pages before exploring further.

# RWA Issuers List

> To query all the supported RWA issuers on Coingecko

#### Notes

* Use this endpoint to get issuer IDs for endpoints that require an `issuer` or `issuer_ids` parameter, such as [RWA List with Market Data](https://docs.coingecko.com/reference/rwas-markets.md).
* No pagination required — the full list is returned in a single response.

**Cache / Update Frequency:**

#### SDK Examples

New to the SDK? Install and authenticate the `client` first:\

[TypeScript](https://docs.coingecko.com/docs/sdk-typescript.md) | [Python](https://docs.coingecko.com/docs/sdk-python.md)

```typescript TypeScript theme={null}
const response = await client.rwas.issuers.getList();

console.log(JSON.stringify(response, null, 2));
```

```python Python theme={null}
response = client.rwas.issuers.get_list()

print(response)
```


## OpenAPI

````yaml openapi-specs/pro-api.json get /rwas/issuers/list
openapi: 3.0.0
info:
  title: CoinGecko Pro API
  version: 3.0.0
servers:
  - url: https://pro-api.coingecko.com/api/v3
security:
  - headerAuth: []
  - queryAuth: []
paths:
  /rwas/issuers/list:
    get:
      summary: RWA Issuers List
      description: To query all the supported RWA issuers on CoinGecko
      operationId: rwas-issuers-list
      responses:
        '200':
          description: List of RWA issuers
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/RwasIssuersList'
              example:
                - id: coinbase-ecosystem
                  name: Coinbase
                - id: xstocks-ecosystem
                  name: xStocks
components:
  schemas:
    RwasIssuersList:
      type: array
      items:
        type: object
        required:
          - id
          - name
        properties:
          id:
            type: string
            description: Issuer ID
          name:
            type: string
            description: Issuer name
  securitySchemes:
    headerAuth:
      type: apiKey
      in: header
      name: x-cg-pro-api-key
      description: >-
        Learn how to [set up your API
        key](https://docs.coingecko.com/docs/setting-up-your-api-key)
    queryAuth:
      type: apiKey
      in: query
      name: x_cg_pro_api_key
      description: >-
        Learn how to [set up your API
        key](https://docs.coingecko.com/docs/setting-up-your-api-key)

````

This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.