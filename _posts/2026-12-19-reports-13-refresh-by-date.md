---
title: "같은 날짜의 전환을 다시 수집하면"
description: "어제 받아 놓은 광고비는 그대로인데 전환 수가 달라졌다. 마케터가 지난주 월요일 자료를 한 번만 다시 받아 달라고 한다."
date: "2026-12-19 15:03:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 13
diagram:
  src: /assets/images/reports/reports-13-refresh-by-date.svg
  alt: "12월 7일의 기존 전환 3건을 최신 값 5건으로 갱신하고 다시 실행해도 5건을 유지한다."
  notes:
    - label: "기준일"
      text: "데이터를 수집한 날과 실적이 귀속된 날짜를 구분한다."
    - label: "재실행"
      text: "동일한 범위의 같은 응답을 두 번 넣어도 결과가 달라지지 않아야 한다."
---

전일자 데이터를 매일 수집하게끔 만들어 놔도 가끔 특정 날짜를 지정해서 다시 받아야 할 때가 있었다. 오늘 아침에 돌았던 작업을 그대로 다시 실행하면 어제 자료를 또 받아 올 테니 조회 날짜부터 확인해야 한다.

## 월요일이 지났는데 월요일 전환이 왜 늘어나나

Kapship에서 월요일에 구글 광고를 클릭하고 들어온 사람이 수요일에 파란 줄노트를 구매했다고 하자. 해당 구매가 월요일 광고 클릭의 성과로 인정되고 클릭한 날짜를 기준으로 보고서를 조회하면 월요일 전환 수가 나중에 늘어날 수 있다.

구매가 발생한 날짜를 기준으로 조회하면 수요일에 잡힐 건이다. 그래서 어느 날짜 자료를 다시 받아야 할지는 마케터가 보고 있는 전환 항목에 따라서도 달라진다.

{% include tech-diagram.html diagram=page.diagram %}

## 다시 받은 5건은 추가된 건수인가

월요일 캠페인별 전환 수를 다시 조회했더니 아래와 같이 나왔다. 일단 계정 하나에 캠페인 하나만 있다고 하자.

| 조회 시점 | 조회 대상 | 매체에서 받은 전환 수 |
| --- | --- | ---: |
| 화요일 아침 | 월요일 | 3 |
| 목요일 아침 | 월요일 | 5 |
| 목요일 점심 | 월요일 | 5 |

목요일 아침에 받아 온 5건에는 기존에 받았던 3건도 포함되어 있다. 이걸 그대로 추가해서 더해 버리면 월요일 전환은 8건이 된다.

## 같은 결과를 두 번 넣어 보자

MySQL에서 날짜, 광고 계정, 캠페인 조합에 유니크 키를 걸어 뒀다고 하자. 여기선 계정과 캠페인을 별칭으로 표기했다.

```sql
INSERT INTO daily_ads
    (report_date, ad_account, campaign, conversions)
VALUES
    ('2026-12-07', 'Kapship', 'note', 5)
AS incoming
ON DUPLICATE KEY UPDATE
    conversions = incoming.conversions;
```

MySQL 8.4에서 위 쿼리를 실행하면 기존 3건이 5건으로 바뀐다. 점심에 한 번 더 실행해도 한 줄에 5건 그대로다. 이렇게 같은 입력으로 몇 번 실행해도 결과가 같은 걸 멱등성이라고 한다.

다만 이번 조회에서 특정 캠페인이 통째로 빠져 있다면 위 쿼리로는 기존 행이 지워지지 않는다. 이 경우엔 해당 날짜의 데이터를 전부 받았는지, 매체에서 실적이 없는 행을 생략했는지도 따로 확인해야 한다.

## 참고 문서

[Google Ads API의 전환 보고서와 날짜 기준](https://developers.google.com/google-ads/api/docs/conversions/reporting)

[MySQL에서 유니크 키가 중복될 때 값 갱신하기](https://dev.mysql.com/doc/refman/8.4/en/insert-on-duplicate.html)
