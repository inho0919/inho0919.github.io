---
title: "광고 보고서 한 줄에는 뭘 넣어야 할까"
description: "광고대행사에서 일할 때 마케터들이 매체별로 접속해서 보던 광고 성과를 한 화면에서 조회할 수 있게 데이터를 수집하는 작업을 했다."
date: "2026-12-19 15:15:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 1
diagram:
  src: /assets/images/reports/reports-01-row-grain.svg
  alt: "매체 A 12건과 매체 B 8건은 서로 다른 캠페인에서 발생한 클릭이다."
  notes:
    - label: "캠페인 번호"
      text: "다른 매체에서 똑같은 번호를 발급할 수 있다."
    - label: "합계"
      text: "총 20건을 원본 두 줄과 같이 더하면 클릭수가 40건이 된다."
---

이때 필요한 게 노출수, 클릭수, 광고비라고 하자. 이 세 가지만 받아 오면 일단 어제 광고비를 얼마 썼는지는 알 수 있을 거다. 근데 마케터가 엑셀 파일을 열어 보더니 아래와 같이 얘기한다.

> 어제 노트 광고 클릭이 20건인데 이 중에 어느 매체에서 몇 건씩 들어온 거예요?

이미 다 더해서 20이라고 저장해 버렸으면 매체에 다시 들어가서 확인해야 한다.

## 엑셀에서 한 줄에 뭘 보여 줄 건가

예시로 쓸 광고주는 문구 쇼핑몰 Kapship이다. 매체 A와 B에 각각 광고 계정이 하나씩 있고 두 곳 다 캠페인명을 그냥 노트라고 해 놨다. 캠페인은 여러 광고를 묶어서 예산 등을 설정하는 단위다.

| 날짜 | 매체 | 계정 | 캠페인 번호 | 캠페인명 | 클릭수 |
| --- | --- | --- | --- | --- | ---: |
| 12월 18일 | A | 가 | 101 | 노트 | 12 |
| 12월 18일 | B | 나 | 101 | 노트 | 8 |

설명을 위해 캠페인 번호까지 똑같이 줬다. 매체 A에서 발급한 101번과 매체 B에서 발급한 101번은 서로 상관이 없다.

{% include tech-diagram.html diagram=page.diagram %}

위와 같이 받아 놓으면 마케터한테는 A에서 12건, B에서 8건이라고 답변하면 된다. 보고서 상단에 전체 클릭수도 같이 노출해 달라고 하면 그때 두 값을 더해서 20건으로 보여 주면 되고.

## 그러면 20건짜리 한 줄도 같이 넣어 놓으면 되나

간혹 엑셀 파일을 내려받아 보면 맨 밑에 합계가 한 줄 더 붙어 있다. 위 표에도 합계를 추가하고 클릭수 컬럼을 쭉 더해 보자. 12에 8에 20까지 더해져서 40이 나온다.

그래서 일자별로 계정 내 캠페인 하나당 한 줄씩 저장하기로 했다면, 합계는 빼고 아래처럼 같은 조건에 두 줄 이상 들어간 게 있는지 확인해 볼 수 있다.

```sql
SELECT report_date, media, account_id, campaign_id, COUNT(*) AS row_count
FROM campaign_daily
GROUP BY report_date, media, account_id, campaign_id
HAVING COUNT(*) > 1
```

위 표만 넣고 돌리면 조회되는 건 없다. 첫 번째 줄을 한 번 더 넣으면 매체 A의 101번이 두 줄이라고 나온다.

여기서 마케터가 모바일이랑 PC도 구분해 달라고 하면 얘기가 달라진다. 같은 날 같은 캠페인이라도 기기별로 여러 줄이 나올 수 있다. 그때는 중복을 확인하는 쿼리에도 기기 구분을 추가해 줘야 한다.

## 참고 문서

[Google Ads API에서 보고서의 조회 기준 정하기](https://developers.google.com/google-ads/api/docs/reporting/segmentation)

[MySQL의 COUNT와 SUM 사용법](https://dev.mysql.com/doc/refman/8.4/en/aggregate-functions.html)
