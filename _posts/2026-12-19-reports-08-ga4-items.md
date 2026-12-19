---
title: "GA4에서 상품별 구매 건수를 뽑아 달라고 하면"
description: "마케터한테 GA4에서 상품별로 구매 건수 좀 뽑아 달라는 요청이 들어왔다고 하자. 파란 줄노트를 한 번에 두 권 주문하면 몇 건으로 잡아 줘야 할까?"
date: "2026-12-19 15:08:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 8
diagram:
  src: /assets/images/reports/reports-08-ga4-items.svg
  alt: "한 번 주문한 파란 줄노트 2권과 검은 줄노트 1권을 상품별로 나눠 봤다."
  notes:
    - label: "구매 건수"
      text: "몇 번 결제했는지 궁금한 경우다."
    - label: "상품 수량"
      text: "각 상품이 몇 권 팔렸는지 보려면 상품명과 구매 수량을 함께 조회한다."
---

Kapship에서 파란 줄노트 두 권이랑 검은 줄노트 한 권을 장바구니에 담고 한꺼번에 결제했다. 주문번호는 하나가 발급됐고 GA4로 구매 이벤트인 `purchase`도 한 번 정상적으로 전송됐다.

## 주문은 한 건인데 노트는 세 권이다

이때 구매 이벤트가 몇 번 발생했는지 보려면 `ecommercePurchases`를 조회하면 된다. 근데 마케터가 궁금한 게 색상별로 노트가 몇 권씩 팔렸는지라면 구매 수량인 `itemsPurchased`를 봐야 한다.

| 상품명 | 구매 수량 |
| --- | ---: |
| 파란 줄노트 | 2 |
| 검은 줄노트 | 1 |

위 표에서 상품명처럼 데이터를 나눠서 볼 기준을 차원이라고 한다. 그 옆에 몇 권씩 팔렸는지 숫자로 표시한 구매 수량은 측정항목이다.

{% include tech-diagram.html diagram=page.diagram %}

## 차원하고 측정항목만 찾아서 넣으면 되나

GA4 데이터를 API로 수집할 때는 요청받은 항목들을 같이 조회할 수 있는지도 확인했다. 각각 조회가 된다고 해서 아무거나 조합해도 된다는 얘기는 아니다.

Google Analytics Data API에는 `checkCompatibility`라는 기능이 있다. 상품명을 기준으로 어떤 측정항목을 추가할 수 있는지 궁금하면 아래와 같이 요청 본문을 작성해 볼 수 있다.

```json
{
  "dimensions": [{"name": "itemName"}],
  "compatibilityFilter": "COMPATIBLE"
}
```

응답의 `metricCompatibilities` 목록에서 `metricMetadata.apiName`이 `itemsPurchased`인 항목을 찾아본다. 위 요청은 같이 쓸 수 있는 항목을 확인하는 용도라 여기서 파란 줄노트가 두 권 팔렸다는 결과까지 나오진 않는다.

## 실제 수량은 어디서 보나

`runReport`에 조회 기간과 함께 차원은 `itemName`, 측정항목은 `itemsPurchased`로 지정해 조회하면 된다. 해당 기간에 앞에서 얘기한 주문만 들어왔다면 위 표처럼 두 줄이 나온다.

두 줄을 더한 3은 판매 수량이다. 이걸 구매 건수라고 적어 놓으면 주문 내역 한 건을 보고 있는 마케터 입장에선 나머지 두 건은 어디서 나온 건가 싶을 거다. 애초에 보고서 컬럼명을 상품별 구매 수량으로 적어 주는 게 좋다.

## 참고 문서

[GA4에서 조회할 수 있는 차원과 측정항목](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema)

[Google Analytics Data API의 호환성 확인 방법](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/checkCompatibility)
