---
title: "GA4 구매 이벤트가 12건인데 왜 15건이 나올까"
description: "GA4에서 구매가 12건으로 나오는데 리포트에는 15건이 찍혀 있다. 그럼 일단 구매 3건이 중복으로 들어갔는지 확인하면 될까?"
date: "2026-12-19 15:07:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 9
diagram:
  src: /assets/images/reports/reports-09-ga4-filter.svg
  alt: "이름에 purchase가 포함되면 재구매 이벤트 3건까지 잡힌다. 정확히 일치하는 이벤트만 세면 12건이다."
  notes:
    - label: "포함 조건"
      text: "이 예시에서는 구매 외에 재구매를 별도 이벤트로 보냈다."
    - label: "일치 조건"
      text: "비교할 양쪽 보고서에서 같은 이벤트만 남겼는지 확인한다."
---

GA4 리포트를 작업할 때는 API로 데이터를 받아 놓고 GA4 화면에도 같은 조건을 걸어서 숫자가 맞는지 확인했다. 이때 제일 설명하기 애매한 게 양쪽 다 구매를 조회했다고 하는데 건수가 다른 경우다.

## 둘 다 구매를 조회한 게 맞나

Kapship에서 파란 줄노트를 구매하면 `purchase` 이벤트를 보낸다고 하자. 이전에 구매했던 사람이 다시 주문하면 재구매를 따로 확인하려고 `repurchase`라는 이벤트도 한 번 더 보내게끔 작업해 뒀다. 뒤에 있는 건 예시를 위해 임의로 추가한 이벤트다.

12월 8일 하루 동안 주문이 12건 들어왔고 이 중 3건은 재구매다. 다른 이벤트는 빼고 두 가지만 보면 아래와 같다.

| 이벤트 이름 | 이벤트 수 |
| --- | ---: |
| purchase | 12 |
| repurchase | 3 |

GA4 화면에서 마케터는 첫 번째 줄을 보고 12건이라고 했다. 근데 수집할 때는 이벤트 이름에 `purchase`가 들어가는 것만 가져오게끔 필터를 걸었다. 자세히 보면 `repurchase` 뒤에도 그대로 `purchase`가 들어가 있다.

{% include tech-diagram.html diagram=page.diagram %}

## 필터 하나만 바꿔서 다시 조회해 보자

일단 같은 속성에서 조회 날짜를 12월 8일로 고정한다. GA4 탐색에서 행에 이벤트 이름을, 값에 이벤트 수를 넣는다. API에서도 각각 `eventName`과 `eventCount`를 넣고 이벤트 이름별로 결과를 펼쳐 본다.

이번엔 양쪽 다 이벤트 이름이 `purchase`와 정확히 일치하도록 바꾼다. Data API 요청에서는 이 부분이다.

```json
{
  "dimensionFilter": {
    "filter": {
      "fieldName": "eventName",
      "stringFilter": {
        "matchType": "EXACT",
        "value": "purchase",
        "caseSensitive": true
      }
    }
  }
}
```

기존에 `CONTAINS`로 조회하면 두 줄을 더해서 15건이었는데 `EXACT`로 바꾸면 한 줄만 남아서 12건이 된다. 이렇게 조회해 보면 3건이 어디서 나왔는지 알 수 있다.

여기서 확인한 건 구매 이벤트가 몇 번 발생했냐는 거다. 만약 주문번호가 서로 다른 주문이 몇 건 들어왔는지 물어본 거라면 주문번호까지 받아서 다시 확인해야 한다.

## 참고 문서

[GA4 Data API의 문자열 필터와 일치 조건](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/FilterExpression)

[GA4에서 조회할 수 있는 측정기준과 측정항목](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema)
