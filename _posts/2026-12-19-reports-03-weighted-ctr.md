---
title: "클릭률 10%와 2%를 합치면 몇 퍼센트일까"
description: "광고 보고서에 합계 한 줄 추가해 달라고 해서 노출수랑 클릭수는 다 더했다. 그럼 클릭률은 어떻게 해야 할까?"
date: "2026-12-19 15:13:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 3
diagram:
  src: /assets/images/reports/reports-03-weighted-ctr.svg
  alt: "각각 클릭률이 10%와 2%인 두 행에서 노출수와 클릭수를 합산하면 전체 클릭률은 2.8%다."
  notes:
    - label: "행별 클릭률"
      text: "두 행에서 광고가 노출된 횟수는 아홉 배 차이가 난다."
    - label: "전체 클릭률"
      text: "두 퍼센트 값의 단순 평균인 6%를 쓰면 실제보다 높게 나온다."
---

Kapship에서 파란 줄노트랑 검은 줄노트를 광고했다. 구글 광고에서 하루 실적을 아래와 같이 조회했다고 하자.

| 광고 | 노출수 | 클릭수 | 클릭률 | 비용 |
| --- | ---: | ---: | ---: | ---: |
| 파란 줄노트 | 100 | 10 | 10% | 3,000원 |
| 검은 줄노트 | 900 | 18 | 2% | 9,000원 |

## 10%랑 2%니까 평균 6%?

클릭률은 광고가 노출된 횟수 대비 클릭한 횟수의 비율이다. 보통 CTR이라고 많이 쓴다. 파란 줄노트는 100번 노출해서 10번 클릭했으니까 10%가 맞다. 검은 줄노트도 900번 중에 18번이니 2%가 맞고.

두 광고를 합쳐서 1,000번 노출했다. 이때 클릭률이 6%면 클릭수가 60건이어야 한다. 근데 실제로 클릭한 건 28건밖에 없다.

{% include tech-diagram.html diagram=page.diagram %}

검은 줄노트 광고가 파란 줄노트 광고보다 9배 더 많이 노출됐는데 둘을 똑같은 비중으로 계산해서 그렇다. 전체 클릭률이 필요하면 클릭수 합계를 노출수 합계로 나눠 주면 된다. 위 예시에서는 **28 ÷ 1,000 × 100 = 2.8%**가 나온다.

## 비용이 120억으로 들어왔다

이번에는 위 표에 있는 비용을 Google Ads API로 받아 보자. `metrics.cost_micros` 값이 각각 3000000000, 9000000000이다. 마케터가 보면 상당히 당황스러울 만한 금액이다.

구글에서 금액을 micros 단위로 내려 주는 경우 100만이 계정 통화의 1에 해당한다. Kapship은 원화 계정이니 둘을 더한 120억을 100만으로 나누면 12,000원이 된다.

```sql
SELECT SUM(cost_micros) / 1000000 AS cost_krw,
       ROUND(100.0 * SUM(clicks) / NULLIF(SUM(impressions), 0), 2) AS ctr_pct
FROM ad_daily
WHERE report_date = '2026-12-18'
```

위 두 줄만 들어 있는 예제 테이블에서 실행하면 비용은 12,000원, 클릭률은 2.80으로 나온다. `NULLIF`는 노출수가 총 0건일 때 0으로 나누지 않게 넣었다. 노출 100건에 클릭이 한 건도 없는 경우는 0%고, 노출 자체가 없어서 계산할 수 없는 경우는 빈칸으로 보여 줄 수 있다.

## 참고 문서

[Google Ads 고객센터의 클릭률 계산 방법](https://support.google.com/google-ads/answer/2615875?hl=ko)

[Google Ads API의 금액 단위와 통화 코드](https://developers.google.com/google-ads/api/reference/rpc/latest/Money)
