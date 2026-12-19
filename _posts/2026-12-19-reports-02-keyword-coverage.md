---
title: "Google Ads에서 키워드 보고서만 받으면 될까"
description: "구글 광고 데이터를 수집할 때 어떤 광고주는 캠페인까지만 보면 됐고, 어떤 광고주는 광고그룹, 키워드까지 보고 싶어 했다."
date: "2026-12-19 15:14:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 2
diagram:
  src: /assets/images/reports/reports-02-keyword-coverage.svg
  alt: "검색 캠페인에서 30건, 쇼핑 캠페인에서 5건이 발생해 계정 전체 클릭수는 35건이다."
  notes:
    - label: "검색 광고"
      text: "이 예시의 검색 캠페인에는 두 광고그룹이 있다."
    - label: "쇼핑 광고"
      text: "키워드가 없는 광고 실적도 계정 전체에는 포함된다."
---

처음부터 제일 상세하게 받아 놓고 위에서 필요한 만큼 더해 주면 되지 않나 싶을 수도 있다. Kapship에서 노트를 광고한다고 하고 일단 키워드별로 클릭수를 뽑아 보자.

## 키워드 세 개를 더하면

검색 캠페인 하나에 광고그룹을 줄노트랑 무지 노트로 나눠 놨다. 각 광고그룹에는 광고를 노출하기 위해 아래와 같이 키워드를 등록했다. 여기서 키워드는 광고주가 등록한 걸 얘기한다. 사용자가 검색창에 실제로 입력한 검색어와는 다를 수 있다.

| 캠페인 | 광고그룹 | 키워드 | 클릭수 |
| --- | --- | --- | ---: |
| 노트 검색 | 줄노트 | 파란 줄노트 | 12 |
| 노트 검색 | 줄노트 | 검은 줄노트 | 8 |
| 노트 검색 | 무지 노트 | 무지 노트 | 10 |

줄노트 광고그룹에서는 20번, 무지 노트 광고그룹에서는 10번 클릭했다. 노트 검색 캠페인 클릭수는 30이다. 여기까지는 잘 맞는다.

{% include tech-diagram.html diagram=page.diagram %}

## 근데 계정에 들어가 보니 35건이다

마케터가 보고 있는 캠페인 목록을 같이 보니 노트 검색 바로 밑에 노트 쇼핑이 하나 더 있다. 쇼핑 광고에서 5건이 들어왔다.

구글 쇼핑 캠페인은 상품 그룹을 가지고 광고를 운영한다. 검색 키워드를 기준으로 보고서를 뽑으면 이 5건은 어디에 들어가야 할까? Google Ads API에서 `segments.keyword.info.text` 같은 검색 키워드 항목을 추가하면 해당 키워드와 연결되지 않는 쇼핑 광고 실적은 결과에서 빠진다.

## 전체 클릭수부터 확인해 보자

Google Ads API에서는 GAQL이라는 쿼리로 조회할 항목과 대상을 지정할 수 있다. 일단 키워드를 빼고 캠페인별로 조회해 보자.

```sql
SELECT campaign.id, campaign.name, metrics.clicks
FROM campaign
WHERE segments.date = '2026-12-18'
```

예시의 두 캠페인만 운영했다면 노트 검색 30건, 노트 쇼핑 5건이 나온다. 키워드 보고서를 대조할 때는 이 중 검색 키워드로만 운영한 노트 검색의 30건을 가지고 비교하면 된다.

나머지 5건도 상세하게 봐야 한다면 어떤 상품을 광고해서 들어온 건지 상품별 실적을 따로 조회해 보면 된다. 키워드 보고서를 몇 번 다시 받아도 이 5건이 채워지진 않는다.

## 참고 문서

[Google Ads API에서 키워드 항목을 추가할 때 빠지는 실적](https://developers.google.com/google-ads/api/docs/reporting/segmentation)

[Google 쇼핑 광고의 상품별 실적 조회](https://developers.google.com/google-ads/api/docs/shopping-ads/reporting)
