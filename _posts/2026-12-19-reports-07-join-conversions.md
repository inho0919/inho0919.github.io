---
title: "전환을 붙였더니 광고비가 두 배로 나왔다"
description: "광고비만 조회하면 12,000원이 맞는데 옆에 구매 건수 하나 추가했더니 24,000원이 나온다."
date: "2026-12-19 15:09:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 7
diagram:
  src: /assets/images/reports/reports-07-join-conversions.svg
  alt: "같은 소재의 구매 2건과 장바구니 5건에 광고비를 각각 붙여 합산하면 24,000원이 된다."
  notes:
    - label: "잘못된 합계"
      text: "조인한 두 줄에 똑같은 광고비가 한 번씩 붙었다."
    - label: "집계 순서"
      text: "전환부터 소재별 한 줄로 정리한 다음 광고비를 연결한다."
---

Kapship에서 파란 줄노트를 광고하고 있다. 12월 18일에 소재 A1로 광고비를 12,000원 썼고, 구매 2건이랑 장바구니 담기 5건이 잡혔다고 하자.

## 광고비가 어느 시점에 늘어났을까

성과를 조회했을 때는 A1이 한 줄 나온다. 전환을 조회하면 구매랑 장바구니 담기가 각각 한 줄씩 나온다. 두 자료를 날짜랑 소재 번호로 연결하고 결과를 그대로 출력해 보면 아래와 같다.

| 소재 | 광고비 | 전환 유형 | 건수 |
| --- | ---: | --- | ---: |
| A1 | 12,000원 | 구매 | 2 |
| A1 | 12,000원 | 장바구니 담기 | 5 |

전환 유형이 두 개니까 광고비도 두 번 붙었다. 여기서 소재별로 묶어서 광고비를 더하면 24,000원이 나온다. 구매 건수는 2건으로 잘 나오니까 광고비 쪽에만 문제가 있는 것처럼 보인다.

{% include tech-diagram.html diagram=page.diagram %}

## 어느 쪽을 먼저 묶어 줄까

보고서 한 줄에 소재 하나씩 보여 줄 거면 전환 쪽도 소재별로 한 줄씩 만들어 놓고 붙이면 된다. 아래는 계정 하나에 18일자 데이터만 담아 놓은 예제다. `performance`에는 소재별로 한 줄씩 들어 있다.

```sql
SELECT p.ad_id, p.cost,
       COALESCE(c.purchases, 0) AS purchases,
       COALESCE(c.carts, 0) AS carts
FROM performance AS p
LEFT JOIN (
    SELECT ad_id,
           SUM(CASE WHEN kind = 'purchase' THEN cnt ELSE 0 END) AS purchases,
           SUM(CASE WHEN kind = 'cart' THEN cnt ELSE 0 END) AS carts
    FROM conversions
    GROUP BY ad_id
) AS c ON p.ad_id = c.ad_id
```

이제 A1은 광고비 12,000원, 구매 2건, 장바구니 담기 5건으로 한 줄이 나온다. `LEFT JOIN`을 쓴 건 광고비만 쓰고 전환은 한 건도 없는 소재도 보여 주기 위해서다. 전환 자료를 정상적으로 다 받았다는 전제하에 빈 값은 0으로 표시했다.

며칠치를 같이 조회한다면 안쪽에서 묶을 때도, 바깥에서 연결할 때도 날짜를 같이 넣어 줘야 한다. 소재 번호만 맞춰 놓으면 어제 쓴 광고비 옆에 오늘 구매한 건수까지 같이 붙는다.

## 참고 문서

[MySQL의 LEFT JOIN 동작 방식](https://dev.mysql.com/doc/refman/8.4/en/join.html)

[MySQL에서 조건에 맞는 값을 합산할 때 쓰는 SUM](https://dev.mysql.com/doc/refman/8.4/en/aggregate-functions.html)
