> ## Documentation Index
> Fetch the complete documentation index at: https://docs.coingecko.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Tokens Data by Token Addresses

> To query multiple tokens data based on the provided token contract addresses on a network

#### Notes

* Addresses not found in GeckoTerminal will be ignored.
* Supports up to **50 contract addresses** per request ([Analyst plan or above](https://www.coingecko.com/en/api/pricing)).
* Returns the top most liquid pool per token, ranked by liquidity (`reserve_in_usd`) and 24-hour volume (`volume_usd`).
* `total_reserve_in_usd` represents the total reserve of the requested token only across all its pools, not both tokens in a pair.
* Unverified token market cap returns `null` — the displayed value on GeckoTerminal may match FDV and might not be accurate. Verified market cap is sourced from Coingecko and may exceed FDV if it includes tokens on other networks.
* Use `include=top_pools` to include top pools data. Add `include_composition=true` to surface balance and liquidity of base and quote tokens (requires `include=top_pools`).
* Bonding curve tokens (non-graduated launchpad tokens) include a `launchpad_details` object with graduation status.

> [!TIP]
>
> For token metadata (socials, websites, description), use [Token Info](https://docs.coingecko.com/reference/token-info-contract-address.md) instead.

**Cache / Update Frequency:**<ul><li>(Paid API)</li><li>(Demo / Keyless API)</li></ul>

#### SDK Examples

New to the SDK? Install and authenticate the `client` first:\

[TypeScript](https://docs.coingecko.com/docs/sdk-typescript.md) | [Python](https://docs.coingecko.com/docs/sdk-python.md)

```typescript TypeScript theme={null}
const response = await client.onchain.networks.tokens.multi.getAddresses('6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN,2g4LS3y2myPe6vj9wTvoBE1wKqxvhnZPoZA9QU9upump', {
  network: 'solana',
});

console.log(JSON.stringify(response, null, 2));
```

```python Python theme={null}
response = client.onchain.networks.tokens.multi.get_addresses(
  "6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN,2g4LS3y2myPe6vj9wTvoBE1wKqxvhnZPoZA9QU9upump",
  network="solana",
)

print(response.model_dump_json(indent=2))
```


## OpenAPI

````yaml openapi-specs/pro-api.json get /onchain/networks/{network}/tokens/multi/{addresses}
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
  /onchain/networks/{network}/tokens/multi/{addresses}:
    get:
      summary: Tokens Data by Token Addresses
      description: >-
        To query multiple tokens data based on the provided token contract
        addresses on a network
      operationId: tokens-data-contract-addresses
      parameters:
        - name: network
          in: path
          required: true
          description: |-
            Network ID. 
            *refers to [`/onchain/networks`](/reference/networks-list).
          schema:
            type: string
            default: solana
        - name: addresses
          in: path
          required: true
          description: >-
            Token contract address, comma-separated if more than one token
            contract address.
          schema:
            type: string
            default: >-
              6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN,2g4LS3y2myPe6vj9wTvoBE1wKqxvhnZPoZA9QU9upump
        - name: include
          in: query
          required: false
          description: Attributes to include.
          schema:
            type: string
            enum:
              - top_pools
        - name: include_composition
          in: query
          required: false
          description: |-
            Include pool composition. 
            Default: `false`
          schema:
            type: boolean
        - name: include_inactive_source
          in: query
          required: false
          description: |-
            Include tokens from inactive pools using the most recent swap. 
            Default: `false`
          schema:
            type: boolean
      responses:
        '200':
          description: Multiple tokens data
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/MultiTokenData'
              example:
                data:
                  - id: solana_8J69rbLTzWWgUJziFY8jeu5tDwEPBwUz4pKBMr5rpump
                    type: token
                    attributes:
                      address: 8J69rbLTzWWgUJziFY8jeu5tDwEPBwUz4pKBMr5rpump
                      name: Wojak
                      symbol: WOJAK
                      decimals: 6
                      image_url: >-
                        https://coin-images.coingecko.com/coins/images/70552/large/o6zl61yh9k32fu3rimuoe4sxlfeq.?1762469550
                      coingecko_coin_id: wojak-4
                      total_supply: '999846202569505.0'
                      normalized_total_supply: '999846202.569505'
                      price_usd: '0.002084321639'
                      fdv_usd: '2084001.07563142'
                      total_reserve_in_usd: >-
                        327436.129455492952500291981212035111416063520235345591137965837590196823952
                      volume_usd:
                        h24: '228371.445386436'
                      market_cap_usd: '2084001.07563142'
                      launchpad_details:
                        graduation_percentage: 100
                        completed: true
                        completed_at: '2025-11-03T20:41:29.000Z'
                        migrated_destination_pool_address: FDrY5i5kuadZ1ik8gPS26qjj9Rw9mpufXMegGC2HNSP7
                      last_trade_timestamp: '1790731366'
                    relationships:
                      top_pools:
                        data:
                          - id: >-
                              solana_FDrY5i5kuadZ1ik8gPS26qjj9Rw9mpufXMegGC2HNSP7
                            type: pool
                  - id: solana_2g4LS3y2myPe6vj9wTvoBE1wKqxvhnZPoZA9QU9upump
                    type: token
                    attributes:
                      address: 2g4LS3y2myPe6vj9wTvoBE1wKqxvhnZPoZA9QU9upump
                      name: SORACAT
                      symbol: SORACAT
                      decimals: 6
                      image_url: >-
                        https://assets.geckoterminal.com/o6djbxjg7ne8k1swjpybmdvtu11s
                      coingecko_coin_id: null
                      total_supply: '1000000000000000.0'
                      normalized_total_supply: '1000000000.0'
                      price_usd: '0.000006746080385'
                      fdv_usd: '6746.080385'
                      total_reserve_in_usd: '5234.61248798976042147487629165'
                      volume_usd:
                        h24: '0.0'
                      market_cap_usd: null
                      launchpad_details:
                        graduation_percentage: 2.16
                        completed: false
                        completed_at: null
                        migrated_destination_pool_address: null
                      last_trade_timestamp: '1759502562'
                    relationships:
                      top_pools:
                        data:
                          - id: >-
                              solana_7Dyotb31T3wmXzCkVvTERDDz2jvfTCCPmqQJxHHhCXyf
                            type: pool
                included:
                  - id: solana_FDrY5i5kuadZ1ik8gPS26qjj9Rw9mpufXMegGC2HNSP7
                    type: pool
                    attributes:
                      base_token_price_usd: >-
                        0.00208432163894381386606703680527831204429338601827604235720366118
                      base_token_price_native_currency: '0.0000175110138572279'
                      base_token_balance: '89863873.280486'
                      base_token_liquidity_usd: '187223.02080146729471902188716461872266289504912929439'
                      quote_token_price_usd: '119.051570029034831081529305070617751762973057862'
                      quote_token_price_native_currency: '1.0'
                      quote_token_balance: '1587.664029707'
                      quote_token_liquidity_usd: '188895.420198528228227827128157517459557984028'
                      base_token_price_quote_token: '0.00001751101386'
                      quote_token_price_base_token: '57106.9161473616'
                      address: FDrY5i5kuadZ1ik8gPS26qjj9Rw9mpufXMegGC2HNSP7
                      name: WOJAK / SOL
                      pool_created_at: '2025-11-03T20:41:29Z'
                      fdv_usd: '2084001.0756876'
                      market_cap_usd: '2084001.0756876'
                      price_change_percentage:
                        m5: '0'
                        m15: '-0.185'
                        m30: '-1.125'
                        h1: '-0.972'
                        h6: '-5.011'
                        h24: '-16.585'
                      transactions:
                        m5:
                          buys: 0
                          sells: 1
                          buyers: 0
                          sellers: 1
                        m15:
                          buys: 0
                          sells: 2
                          buyers: 0
                          sellers: 2
                        m30:
                          buys: 1
                          sells: 2
                          buyers: 1
                          sellers: 2
                        h1:
                          buys: 8
                          sells: 5
                          buyers: 5
                          sellers: 5
                        h6:
                          buys: 90
                          sells: 96
                          buyers: 60
                          sellers: 68
                        h24:
                          buys: 712
                          sells: 754
                          buyers: 448
                          sellers: 475
                      volume_usd:
                        m5: '7.5520152727'
                        m15: '35.3316291363'
                        m30: '131.035565792'
                        h1: '448.6251261241'
                        h6: '21366.9631188042'
                        h24: '193627.935921759'
                      reserve_in_usd: '376118.441'
                      last_trade_timestamp: '1790731998'
                    relationships:
                      base_token:
                        data:
                          id: solana_8J69rbLTzWWgUJziFY8jeu5tDwEPBwUz4pKBMr5rpump
                          type: token
                      quote_token:
                        data:
                          id: solana_So11111111111111111111111111111111111111112
                          type: token
                      dex:
                        data:
                          id: pumpswap
                          type: dex
                  - id: solana_7Dyotb31T3wmXzCkVvTERDDz2jvfTCCPmqQJxHHhCXyf
                    type: pool
                    attributes:
                      base_token_price_usd: '0.000006746080385'
                      base_token_price_native_currency: '0.0000000294042292075217'
                      base_token_balance: '775948727.097393'
                      base_token_liquidity_usd: >-
                        5248.9884755507223940299343365554517590694012261684516223803972
                      quote_token_price_usd: '229.4255135152'
                      quote_token_price_native_currency: '1.0'
                      quote_token_balance: '0.487321883'
                      quote_token_liquidity_usd: '112.1111244392582328850588200028936997988529170348984'
                      base_token_price_quote_token: '0.00000002940422921'
                      quote_token_price_base_token: '34008713.2685048'
                      address: 7Dyotb31T3wmXzCkVvTERDDz2jvfTCCPmqQJxHHhCXyf
                      name: SORACAT / SOL
                      pool_created_at: '2025-10-03T14:42:39Z'
                      fdv_usd: '6746.080385'
                      market_cap_usd: null
                      price_change_percentage:
                        m5: '0'
                        m15: '0'
                        m30: '0'
                        h1: '0'
                        h6: '0'
                        h24: '0'
                      transactions:
                        m5:
                          buys: 0
                          sells: 0
                          buyers: 0
                          sellers: 0
                        m15:
                          buys: 0
                          sells: 0
                          buyers: 0
                          sellers: 0
                        m30:
                          buys: 0
                          sells: 0
                          buyers: 0
                          sellers: 0
                        h1:
                          buys: 0
                          sells: 0
                          buyers: 0
                          sellers: 0
                        h6:
                          buys: 0
                          sells: 0
                          buyers: 0
                          sellers: 0
                        h24:
                          buys: 0
                          sells: 0
                          buyers: 0
                          sellers: 0
                      volume_usd:
                        m5: '0.0'
                        m15: '0.0'
                        m30: '0.0'
                        h1: '0.0'
                        h6: '0.0'
                        h24: '0.0'
                      reserve_in_usd: '5361.0996'
                      last_trade_timestamp: '1759502562'
                    relationships:
                      base_token:
                        data:
                          id: solana_2g4LS3y2myPe6vj9wTvoBE1wKqxvhnZPoZA9QU9upump
                          type: token
                      quote_token:
                        data:
                          id: solana_So11111111111111111111111111111111111111112
                          type: token
                      dex:
                        data:
                          id: pump-fun
                          type: dex
components:
  schemas:
    MultiTokenData:
      type: object
      required:
        - data
      properties:
        data:
          type: array
          items:
            $ref: '#/components/schemas/TokenItem'
        included:
          type: array
          description: Included top pool data, present when include=top_pools is specified
          items:
            type: object
            properties:
              id:
                type: string
              type:
                type: string
              attributes:
                type: object
                properties:
                  base_token_price_usd:
                    type: string
                  base_token_price_native_currency:
                    type: string
                  base_token_balance:
                    type: string
                    description: Base token balance in pool
                  base_token_liquidity_usd:
                    type: string
                    description: Base token liquidity in USD
                  quote_token_price_usd:
                    type: string
                  quote_token_price_native_currency:
                    type: string
                  quote_token_balance:
                    type: string
                    description: Quote token balance in pool
                  quote_token_liquidity_usd:
                    type: string
                    description: Quote token liquidity in USD
                  base_token_price_quote_token:
                    type: string
                  quote_token_price_base_token:
                    type: string
                  address:
                    type: string
                  name:
                    type: string
                  pool_created_at:
                    type: string
                  fdv_usd:
                    type: string
                    nullable: true
                  market_cap_usd:
                    type: string
                    nullable: true
                  price_change_percentage:
                    type: object
                    properties:
                      m5:
                        type: string
                      m15:
                        type: string
                      m30:
                        type: string
                      h1:
                        type: string
                      h6:
                        type: string
                      h24:
                        type: string
                  transactions:
                    type: object
                    properties:
                      m5:
                        type: object
                        properties:
                          buys:
                            type: integer
                          sells:
                            type: integer
                          buyers:
                            type: integer
                          sellers:
                            type: integer
                      m15:
                        type: object
                        properties:
                          buys:
                            type: integer
                          sells:
                            type: integer
                          buyers:
                            type: integer
                          sellers:
                            type: integer
                      m30:
                        type: object
                        properties:
                          buys:
                            type: integer
                          sells:
                            type: integer
                          buyers:
                            type: integer
                          sellers:
                            type: integer
                      h1:
                        type: object
                        properties:
                          buys:
                            type: integer
                          sells:
                            type: integer
                          buyers:
                            type: integer
                          sellers:
                            type: integer
                      h6:
                        type: object
                        properties:
                          buys:
                            type: integer
                          sells:
                            type: integer
                          buyers:
                            type: integer
                          sellers:
                            type: integer
                      h24:
                        type: object
                        properties:
                          buys:
                            type: integer
                          sells:
                            type: integer
                          buyers:
                            type: integer
                          sellers:
                            type: integer
                  volume_usd:
                    type: object
                    properties:
                      m5:
                        type: string
                      m15:
                        type: string
                      m30:
                        type: string
                      h1:
                        type: string
                      h6:
                        type: string
                      h24:
                        type: string
                  reserve_in_usd:
                    type: string
                  last_trade_timestamp:
                    type: string
                    description: Last trade timestamp in UNIX
              relationships:
                type: object
                properties:
                  base_token:
                    type: object
                    properties:
                      data:
                        type: object
                        properties:
                          id:
                            type: string
                          type:
                            type: string
                  quote_token:
                    type: object
                    properties:
                      data:
                        type: object
                        properties:
                          id:
                            type: string
                          type:
                            type: string
                  dex:
                    type: object
                    properties:
                      data:
                        type: object
                        properties:
                          id:
                            type: string
                          type:
                            type: string
    TokenItem:
      type: object
      required:
        - id
        - type
        - attributes
        - relationships
      properties:
        id:
          type: string
          description: Token identifier
        type:
          type: string
          description: Resource type
        attributes:
          type: object
          required:
            - address
            - name
            - symbol
            - decimals
            - image_url
            - coingecko_coin_id
            - total_supply
            - normalized_total_supply
            - price_usd
            - fdv_usd
            - total_reserve_in_usd
            - volume_usd
            - market_cap_usd
          properties:
            address:
              type: string
              description: Token contract address
            name:
              type: string
              description: Token name
            symbol:
              type: string
              description: Token symbol
            decimals:
              type: integer
              description: Token decimals
            image_url:
              type: string
              nullable: true
              description: Token image URL
            coingecko_coin_id:
              type: string
              nullable: true
              description: CoinGecko coin ID
            total_supply:
              type: string
              description: Token total supply
            normalized_total_supply:
              type: string
              description: Normalized token total supply
            price_usd:
              type: string
              nullable: true
              description: Token price in USD
            fdv_usd:
              type: string
              nullable: true
              description: Fully diluted valuation in USD
            total_reserve_in_usd:
              type: string
              description: Total reserve in USD across all pools
            volume_usd:
              type: object
              description: Volume in USD
              properties:
                h24:
                  type: string
            market_cap_usd:
              type: string
              nullable: true
              description: Market cap in USD
            last_trade_timestamp:
              type: string
              description: Last trade timestamp in UNIX
            launchpad_details:
              type: object
              description: Launchpad details for pump-style tokens
              properties:
                graduation_percentage:
                  type: number
                completed:
                  type: boolean
                completed_at:
                  type: string
                  nullable: true
                migrated_destination_pool_address:
                  type: string
                  nullable: true
        relationships:
          type: object
          properties:
            top_pools:
              type: object
              properties:
                data:
                  type: array
                  items:
                    type: object
                    properties:
                      id:
                        type: string
                      type:
                        type: string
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