> ## Documentation Index
> Fetch the complete documentation index at: https://docs.coingecko.com/llms.txt
> Use this file to discover all available pages before exploring further.

# RWA List

> To query all the supported real world assets (RWAs) on Coingecko with RWA ID, name and symbol

#### Notes

* Use this endpoint to get RWA IDs for other endpoints that require an `id` parameter.
* Returns all RWAs by default. Use `asset_type` to filter for a single type.
* No pagination required — the full list is returned in a single response.
* Includes non-tokenized RWAs, which have no tokenized market data. [RWA List with Market Data](https://docs.coingecko.com/reference/rwas-markets.md) only returns them with `include_non_tokenized=true`.
* Equivalent page on [Coingecko Real World Assets](https://www.coingecko.com/en/real-world-assets).

**Cache / Update Frequency:**<ul><li>(Paid API)</li><li>(Demo / Keyless API)</li></ul>

#### SDK Examples

New to the SDK? Install and authenticate the `client` first:\

[TypeScript](https://docs.coingecko.com/docs/sdk-typescript.md) | [Python](https://docs.coingecko.com/docs/sdk-python.md)

```typescript TypeScript theme={null}
const response = await client.rwas.getList();

console.log(JSON.stringify(response, null, 2));
```

```python Python theme={null}
response = client.rwas.get_list()

print(response)
```


## OpenAPI

````yaml openapi-specs/pro-api.json get /rwas/list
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
  /rwas/list:
    get:
      summary: RWA List
      description: >-
        To query all the supported real world assets (RWAs) on CoinGecko with
        RWA ID, name and symbol
      operationId: rwas-list
      parameters:
        - name: asset_type
          in: query
          required: false
          description: Filter by RWA asset type.
          schema:
            type: string
            enum:
              - stock
              - commodity
              - etf
      responses:
        '200':
          description: List of RWAs
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/RwasList'
              example:
                - id: gold
                  symbol: XAU
                  name: Gold
                  asset_type: commodity
                - id: ibm
                  symbol: IBM
                  name: IBM
                  asset_type: stock
components:
  schemas:
    RwasList:
      type: array
      items:
        type: object
        required:
          - id
          - symbol
          - name
          - asset_type
        properties:
          id:
            type: string
            description: RWA ID
          symbol:
            type: string
            description: RWA symbol
          name:
            type: string
            description: RWA name
          asset_type:
            type: string
            enum:
              - stock
              - commodity
              - etf
            description: RWA asset type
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