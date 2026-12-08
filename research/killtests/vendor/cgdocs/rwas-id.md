> ## Documentation Index
> Fetch the complete documentation index at: https://docs.coingecko.com/llms.txt
> Use this file to discover all available pages before exploring further.

# RWA Data by ID

> To query all the metadata, market data and tokens of a RWA based on a particular RWA ID

#### Notes

* Find an RWA's API ID via [RWA List](https://docs.coingecko.com/reference/rwas-list.md).
* Returns metadata only by default — set `tokens`, `tokenized_market_data` and `perps_market_data` to `true` to include those objects.
* `perps_market_data` returns both the RWA-level aggregate and, when `tokens` is also `true`, the per-token breakdown.
* Each `tokens.id` is also a coin ID. Use it with [Coin Data by ID](https://docs.coingecko.com/reference/coins-id.md) to query the individual token.

> [!NOTE]
>
> `tokenized_market_data` reflects the aggregated onchain tokenized market, not the underlying asset's spot market. All values are in USD.

**Cache / Update Frequency:**

#### SDK Examples

New to the SDK? Install and authenticate the `client` first:\

[TypeScript](https://docs.coingecko.com/docs/sdk-typescript.md) | [Python](https://docs.coingecko.com/docs/sdk-python.md)

```typescript TypeScript theme={null}
const response = await client.rwas.getID('gold');

console.log(JSON.stringify(response, null, 2));
```

```python Python theme={null}
response = client.rwas.get_id("gold")

print(response.model_dump_json(indent=2))
```


## OpenAPI

````yaml openapi-specs/pro-api.json get /rwas/{id}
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
  /rwas/{id}:
    get:
      summary: RWA Data by ID
      description: >-
        To query all the metadata, market data and tokens of a RWA based on a
        particular RWA ID
      operationId: rwas-id
      parameters:
        - name: id
          in: path
          required: true
          description: |-
            RWA ID. 
            *refers to [`/rwas/list`](/reference/rwas-list)
          schema:
            type: string
            default: gold
        - name: sparkline
          in: query
          required: false
          description: |-
            Include sparkline 7-day data. 
            Default: false
          schema:
            type: boolean
        - name: tokens
          in: query
          required: false
          description: |-
            Include tokens data. 
            Default: false
          schema:
            type: boolean
        - name: tokenized_market_data
          in: query
          required: false
          description: |-
            Include tokenized market data. 
            Default: false
          schema:
            type: boolean
        - name: perps_market_data
          in: query
          required: false
          description: |-
            Include perpetuals market data. 
            Default: false
          schema:
            type: boolean
      responses:
        '200':
          description: RWA data
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/RwasID'
              example:
                id: gold
                symbol: xau
                name: Gold
                asset_type: commodity
                image:
                  thumb: >-
                    https://coin-images.coingecko.com/coins/images/10481/thumb/logo.png?1774627372
                  small: >-
                    https://coin-images.coingecko.com/coins/images/10481/small/logo.png?1774627372
                  large: >-
                    https://coin-images.coingecko.com/coins/images/10481/large/logo.png?1774627372
                web_slug: gold
                tokens:
                  - id: tether-gold
                    symbol: xaut
                    name: Tether Gold
                    platforms:
                      ethereum: '0x68749665ff8d2d112fa859aa293f07a622782f38'
                    issuer_details:
                      id: tether-ecosystem
                      name: Tether
                    perps_market_data:
                      volume_24h: 1954758829.5191464
                      open_interest_24h: 1336589057.9573011
                  - id: pax-gold
                    symbol: paxg
                    name: PAX Gold
                    platforms:
                      ethereum: '0x45804880de22913dafe09f4980848ece6ecbaf78'
                    issuer_details:
                      id: paxos-ecosystem
                      name: Paxos Global
                    perps_market_data:
                      volume_24h: 444834538.1260172
                      open_interest_24h: 563850051.3234763
                tokenized_market_data:
                  current_price: 4325.388412841455
                  market_cap: 5226930984.54683
                  total_volume: 370143676.04940695
                  high_24h: 4337.636910965984
                  low_24h: 4265.225091868207
                  price_change_24h: 31.508789145972514
                  price_change_percentage_24h: 0.73381
                  market_cap_change_24h: 42665678.302101135
                  market_cap_change_percentage_24h: 0.82298
                  last_updated: '2026-09-16T06:49:00Z'
                  sparkline_in_7d:
                    price:
                      - 4398.794934375798
                      - 4399.814826523387
                      - 4407.595134436859
                  price_change_percentage_1h_in_currency: -0.07102
                  price_change_percentage_24h_in_currency: 0.73381
                  price_change_percentage_7d_in_currency: -1.65248
                  price_change_percentage_14d_in_currency: 0.03663
                  price_change_percentage_30d_in_currency: -1.19872
                  price_change_percentage_200d_in_currency: -17.96545
                  price_change_percentage_1y_in_currency: 11.51039
                perps_market_data:
                  volume_24h: 7416589039.8701
                  open_interest_24h: 4536346045.728076
                last_updated: '2026-09-16T06:49:00Z'
components:
  schemas:
    RwasID:
      type: object
      required:
        - id
        - symbol
        - name
        - asset_type
        - image
        - web_slug
        - last_updated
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
        image:
          type: object
          description: Image URLs of one of the RWA's tokens
          properties:
            thumb:
              type: string
              description: Thumbnail image URL
            small:
              type: string
              description: Small image URL
            large:
              type: string
              description: Large image URL
        web_slug:
          type: string
          description: RWA web slug
        tokens:
          type: array
          description: Tokens tracking this RWA
          items:
            type: object
            properties:
              id:
                type: string
                description: Token ID
              symbol:
                type: string
                description: Token symbol
              name:
                type: string
                description: Token name
              platforms:
                type: object
                description: Token asset platform and contract address
                additionalProperties:
                  type: string
              issuer_details:
                type: object
                description: Token issuer details
                properties:
                  id:
                    type: string
                    description: Issuer ID
                  name:
                    type: string
                    description: Issuer name
              perps_market_data:
                type: object
                description: Perpetuals market data of the token
                properties:
                  volume_24h:
                    type: number
                    nullable: true
                    description: 24-hour perpetuals trading volume in target currency
                  open_interest_24h:
                    type: number
                    nullable: true
                    description: 24-hour perpetuals open interest in target currency
        tokenized_market_data:
          type: object
          description: Aggregated tokenized market data
          properties:
            current_price:
              type: number
              nullable: true
              description: Current price in target currency
            market_cap:
              type: number
              nullable: true
              description: Market cap in target currency
            total_volume:
              type: number
              nullable: true
              description: Total trading volume in target currency
            high_24h:
              type: number
              nullable: true
              description: 24-hour price high in target currency
            low_24h:
              type: number
              nullable: true
              description: 24-hour price low in target currency
            price_change_24h:
              type: number
              nullable: true
              description: 24-hour price change in target currency
            price_change_percentage_24h:
              type: number
              nullable: true
              description: 24-hour price change percentage
            market_cap_change_24h:
              type: number
              nullable: true
              description: 24-hour market cap change in target currency
            market_cap_change_percentage_24h:
              type: number
              nullable: true
              description: 24-hour market cap change percentage
            last_updated:
              type: string
              format: date-time
              description: Last updated timestamp
            sparkline_in_7d:
              type: object
              description: Sparkline price data for the last 7 days
              properties:
                price:
                  type: array
                  items:
                    type: number
                  description: Array of price values
            price_change_percentage_1h_in_currency:
              type: number
              nullable: true
              description: 1-hour price change percentage in target currency
            price_change_percentage_24h_in_currency:
              type: number
              nullable: true
              description: 24-hour price change percentage in target currency
            price_change_percentage_7d_in_currency:
              type: number
              nullable: true
              description: 7-day price change percentage in target currency
            price_change_percentage_14d_in_currency:
              type: number
              nullable: true
              description: 14-day price change percentage in target currency
            price_change_percentage_30d_in_currency:
              type: number
              nullable: true
              description: 30-day price change percentage in target currency
            price_change_percentage_200d_in_currency:
              type: number
              nullable: true
              description: 200-day price change percentage in target currency
            price_change_percentage_1y_in_currency:
              type: number
              nullable: true
              description: 1-year price change percentage in target currency
        perps_market_data:
          type: object
          description: Aggregated perpetuals market data
          properties:
            volume_24h:
              type: number
              nullable: true
              description: 24-hour perpetuals trading volume in target currency
            open_interest_24h:
              type: number
              nullable: true
              description: 24-hour perpetuals open interest in target currency
        last_updated:
          type: string
          format: date-time
          description: Last updated timestamp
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