---
title: "GA4 보고서가 딱 1만 행에서 끊겼다"
description: "일주일 치 페이지별 조회 수를 받았는데 결과가 딱 10,000줄이다. 기간을 한 달로 늘려 봤더니 이번에도 10,000줄이다."
date: "2026-12-19 15:05:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 11
diagram:
  src: /assets/images/reports/reports-11-pagination.svg
  alt: "첫 요청과 두 번째 요청에서 각각 1만 행씩 받은 뒤 마지막 3,417행을 가져온다."
  notes:
    - label: "요청 조건"
      text: "같은 날짜와 정렬 기준을 유지하면서 시작 위치만 바꾼다."
    - label: "수집 결과"
      text: "세 번 받은 행 수의 합계를 응답에 표시한 전체 행 수와 비교한다."
---

이런 경우엔 조회 기간을 하루씩 잘라서 다시 받아 보기 전에 응답에 `rowCount`가 얼마로 왔는지부터 보면 된다.

## 조회 수 1만 건하고 결과 1만 줄

Kapship에서 지난달에 어떤 페이지를 많이 봤는지 확인하려고 GA4 Data API로 보고서를 요청했다. 측정기준은 페이지 경로인 `pagePath` 하나만 넣고 측정항목은 조회 수인 `screenPageViews`를 넣었다.

파란 줄노트 상세 페이지를 500번 봤으면 이 페이지에 대한 결과는 한 줄이고 조회 수 컬럼에 500이 들어간다. 이렇게 10,000줄이면 페이지별 조회 수를 다 더한 값은 훨씬 클 수도 있다.

`runReport`를 호출할 때 한 번에 받을 행 수인 `limit`을 생략하면 기본값이 10,000이다. 응답에 실제로 들어 있는 `rows`의 길이는 10,000인데 `rowCount`가 23,417이면 아직 못 받은 게 13,417줄 더 있다.

{% include tech-diagram.html diagram=page.diagram %}

## 두 번째 요청은 몇 번부터 하나

`offset`은 앞에서 몇 줄을 건너뛸지 정하는 값이다. 첫 줄부터 받겠다면 0이고, 앞에 10,000줄을 이미 받았으면 10,000을 넣는다.

| 요청 순서 | offset | limit | 받은 행 수 | 누적 행 수 |
| --- | ---: | ---: | ---: | ---: |
| 첫 번째 | 0 | 10000 | 10000 | 10000 |
| 두 번째 | 10000 | 10000 | 10000 | 20000 |
| 세 번째 | 20000 | 10000 | 3417 | 23417 |

매번 `rowCount`에 23,417이 들어오더라도 세 번 더하면 안 된다. 이 값은 요청한 조건에 맞는 전체 행 수다.

## 23,417줄이면 다 받은 건가

파일 세 개를 합쳤는데 두 번째 파일의 첫 줄이 첫 번째 파일의 마지막 줄하고 같은 페이지라면 어떨까? 줄 수가 맞아도 페이지 하나가 빠졌을 수 있다.

위 예시라면 `orderBys`에 페이지 경로 오름차순을 지정해서 세 번 다 같은 순서로 요청한다. 다 받고 나면 서로 다른 페이지 경로도 23,417개인지 확인한다. 조회 수가 같은 페이지가 여럿일 수 있으니 조회 수 순으로만 정렬하는 건 피한다.

수집 도중에 원본이 바뀌면 정렬을 해도 결과가 달라질 수 있다. 중간에 전체 행 수가 달라지거나 남은 행이 있는데 빈 응답이 왔다면 그 상태로 완료 처리하지 않고 해당 기간을 다시 확인한다.

## 참고 문서

[GA4 보고서 요청에 사용하는 offset과 limit](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport)

[보고서 응답에 들어 있는 rows와 rowCount](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/RunReportResponse)
