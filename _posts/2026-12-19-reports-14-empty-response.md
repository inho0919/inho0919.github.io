---
title: "0건하고 수집 실패는 어떻게 구분할까"
description: "어제는 노트가 한 권도 안 팔렸다고 한다. 그러면 오늘 아침에 받은 구매 보고서는 한 줄도 없는 게 맞나?"
date: "2026-12-19 15:02:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 14
diagram:
  src: /assets/images/reports/reports-14-empty-response.svg
  alt: "정상적인 빈 응답은 조회 조건을 확인하고 권한 오류가 났을 때는 기존 네 건을 유지한다."
  notes:
    - label: "빈 결과"
      text: "해당 조건에 맞는 행이 없다는 응답을 받았다."
    - label: "요청 실패"
      text: "보고서 자체를 받지 못했다. 이전 값과 마지막 성공 시점을 같이 본다."
---

Kapship에서 GA4로 보내는 이벤트 중에 이름이 `purchase`인 것만 골라서 날짜별로 몇 번 발생했는지 확인한다고 하자. 어제 하루만 조회했더니 결과가 비어 있다.

## 빈 목록이 어디서 나왔나

정상적으로 조회했는데 조건에 맞는 데이터가 한 줄도 없을 수 있다. 근데 아래처럼 작성하면 조회하는 도중에 문제가 생겨도 똑같이 빈 목록이 넘어온다.

```python
def get_rows():
    try:
        return list(run_report().rows)
    except Exception:
        return []
```

여기서 `run_report()`는 조회에 실패하면 예외를 발생시키는 함수라고 하자. GA4 속성에 접근할 권한이 없어서 403 오류가 나도 이 함수를 호출한 쪽에서는 빈 목록만 받는다. 그러면 로그에 수집 완료 0건이라고 찍혀도 실제로 조회가 됐는지 알 수가 없다.

{% include tech-diagram.html diagram=page.diagram %}

## 수집한 행 수하고 구매 건수는 따로 보자

같은 날짜를 처음부터 한 번에 조회한 경우만 놓고 보면 아래와 같다.

| 조회 결과 | 받은 행 수 | 확인 가능한 내용 |
| --- | ---: | --- |
| 정상 응답, 구매 이벤트 수 4 | 1 | 구매 이벤트 4건 |
| 정상 응답, 전체 행 수 0 | 0 | 조회 조건에 맞는 행 없음 |
| 권한 오류 403 | 확인 불가 | 수집 실패 |

GA4 Data API에 `keepEmptyRows`를 켜서 보내면 측정항목이 전부 0인 행도 필터에 걸리지 않는 한 받을 수 있다. 그래도 한 번도 기록되지 않은 이벤트를 새로 만들어서 0으로 채워 주진 않는다.

그래서 보고서에 날짜를 빠짐없이 보여 줘야 한다면 조회가 정상적으로 끝났는지부터 구분하고, 빈 날짜를 어떤 조건에서 0으로 표시할지 정해 놓는 게 좋다.

## 기존에 4건이 있었는데 오늘은 비어 있다면

어제 정상적으로 4건을 받았던 날짜를 다시 조회하다가 403이 났다. 이때는 기존 4건을 유지하되 마지막으로 정상 수집한 시각과 이번 갱신이 실패했다는 내용을 같이 보여 주는 편이 낫다.

정상 응답인데 4건이 사라졌다면 얘기가 달라진다. 우선 조회한 날짜와 속성, 필터가 같은지 확인한다. 같은 조건으로 GA4에서도 결과가 사라졌다면 원인을 확인한 뒤 해당 날짜의 값도 정정해야 한다.

## 참고 문서

[GA4 보고서에서 빈 행을 처리하는 방법](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport)

[GA4 Data API 오류 코드와 원인](https://developers.google.com/analytics/devguides/reporting/data/v1/errors)
