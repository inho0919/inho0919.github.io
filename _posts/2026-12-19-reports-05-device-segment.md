---
title: "기기 항목을 추가했더니 캠페인이 두 줄 나왔다"
description: "기기별로도 볼 수 있게 해 달라고 해서 조회하는 항목에 딱 하나 추가했다. 근데 그동안 한 줄씩 들어오던 캠페인이 두 줄씩 들어온다."
date: "2026-12-19 15:11:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 5
diagram:
  src: /assets/images/reports/reports-05-device-segment.svg
  alt: "캠페인 30건을 모바일 18건과 컴퓨터 12건으로 나눴다. 세 값을 다 더하면 두 배가 된다."
  notes:
    - label: "행의 개수"
      text: "기기 항목을 추가하면 같은 캠페인이 여러 줄에 나온다."
    - label: "중복 확인"
      text: "캠페인 합계와 기기별 상세를 따로 구분한다."
---

Kapship에서 진행한 노트 검색 캠페인의 하루 클릭수는 30건이다. 구글 광고에서 모바일로 몇 번 클릭했는지도 같이 보고 싶다고 하자.

## 캠페인 번호가 똑같이 두 번 나온다

아래는 Google Ads API에서 사용하는 조회 쿼리다. `segments.device`가 이번에 추가한 항목이다.

```sql
SELECT segments.date, campaign.id, segments.device, metrics.clicks
FROM campaign
WHERE segments.date = '2026-12-18'
```

| 날짜 | 캠페인 번호 | 기기 | 클릭수 |
| --- | --- | --- | ---: |
| 12월 18일 | 101 | MOBILE | 18 |
| 12월 18일 | 101 | DESKTOP | 12 |

예시에서는 모바일이랑 컴퓨터에서만 클릭이 발생했다고 하자. 위 쿼리처럼 기기로 나눠서 클릭수만 요청하면 클릭이 0건인 태블릿은 따로 한 줄 나오지 않는다. 캠페인 번호는 똑같아도 18건이랑 12건은 각각 다른 기기에서 발생한 클릭이다. 이렇게 실적을 특정 기준에 따라 나눠서 볼 때 쓰는 항목을 세그먼트라고 한다.

{% include tech-diagram.html diagram=page.diagram %}

## 중복이면 업데이트하게 해 놨는데

여기서 기존에 쓰던 테이블에 기기 컬럼만 하나 추가해서 넣어 보자. 계정 하나만 쓰고 있고 날짜와 캠페인 번호가 같으면 기존 클릭수를 새 값으로 바꾸게끔 해 놨다.

위 표 순서대로 넣으면 첫 줄에서 18건이 들어가고 두 번째 줄에서 12건으로 바뀐다. 두 줄 다 정상적으로 처리했다는 로그가 찍혀도 정작 보고서에는 12건밖에 안 나온다.

그럼 기기까지 구분해서 두 줄을 넣으면 될까? 기존에 기기 구분 없이 받아 놓은 30건이 그대로 남아 있다면 이번에는 합계가 60건이 된다.

## 바꾼 날짜 전후를 확인해 보자

나라면 우선 기기별 내역을 별도 테이블에 넣고 기존 보고서의 30건과 새로 받은 18건, 12건의 합이 맞는지 비교해 볼 거다. 이때 계정과 조회 기간은 동일하게 맞춰 둔다.

기기별 조회를 18일부터 시작했다면 17일 실적은 기기별로 몇 건인지 아직 모른다. 마케터가 일주일치를 보고 싶다고 하면 빠진 기간도 기기별로 다시 받아 줘야 한다. 그전까지는 조회할 수 있는 기간을 화면에 표시해 주는 게 좋다.

## 참고 문서

[Google Ads API에서 기기에 따라 실적 나누기](https://developers.google.com/google-ads/api/docs/reporting/segmentation)

[Google Ads API에서 실적이 0인 행을 반환하는 기준](https://developers.google.com/google-ads/api/docs/reporting/zero-metrics)
