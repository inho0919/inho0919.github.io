---
title: "인기 검색어와 상품 순위 수집하기"
description: "파란 줄노트가 1위라고 해서 줄노트로 검색해 봤더니 맨 위에는 검은 줄노트가 나온다."
date: "2026-12-19 01:06:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 10
diagram:
  src: /assets/images/scraping/scraping-dynamic-10-rankings.svg
  alt: "줄노트 검색 결과에서는 파란 줄노트가 두 번째이고 노트 카테고리의 인기순 목록에서는 첫 번째다."
  notes:
    - label: "인기 검색어"
      text: "줄노트가 첫 번째에 나온다고 파란 줄노트가 1위라는 얘기는 아니다."
    - label: "상품 순서"
      text: "같은 파란 줄노트라도 검색 결과와 카테고리 목록에서 순서가 달라진다."
---

자사몰에서 인기 검색어를 가져오는 작업도 했었고 카테고리별로 상품 순위를 조회하는 작업도 했었다. 둘 다 순위가 들어가다 보니 ‘줄노트 1위’라고만 적어 놓으면 어느 쪽 얘기인지 애매하다.

이번에는 Kapship 문구점에 검색창을 하나 추가했다고 하자. 검색어를 입력하기 전에 검색창을 클릭하면 인기 검색어가 나오는 식이다.

## 줄노트가 1위다

인기 검색어 첫 번째가 줄노트고 두 번째가 볼펜이다. 줄노트를 클릭하니 검은 줄노트, 파란 줄노트 순으로 나온다. 이번에는 검색창을 닫고 노트 카테고리로 들어가서 인기순으로 정렬했다. 여기서는 파란 줄노트가 맨 앞에 나온다.

| 구분 | 첫 번째 | 두 번째 |
| --- | --- | --- |
| 인기 검색어 | 줄노트 | 볼펜 |
| 줄노트 검색 결과 | 검은 줄노트 | 파란 줄노트 |
| 노트 카테고리 인기순 | 파란 줄노트 | 검은 줄노트 |

맨 위에 있는 줄노트는 검색어다. 여기에 상품 코드를 붙이려고 하면 파란색을 넣어야 되나 검은색을 넣어야 되나 싶을 거다. 둘 다 들어갈 필요가 없다. 상품을 아직 조회하지도 않았다.

{% include tech-diagram.html diagram=page.diagram %}

## 상품이 몇 번째에 나오는지 세어 보기

이번에는 두 번째 줄하고 세 번째 줄을 가지고 파란 줄노트가 각각 몇 번째에 나오는지 확인해 보자. 검색 결과는 기본 정렬 그대로 가져왔고 화면에 별도로 순위가 적혀 있지는 않다고 가정했다.

```python
from datetime import datetime, timedelta, timezone

kst = timezone(timedelta(hours=9))
checkedAt = datetime.now(kst).isoformat(timespec="seconds")

results = [
    ("검색", "줄노트", "기본순", ["NOTE-BLACK-01", "NOTE-BLUE-01"]),
    ("카테고리", "노트", "인기순", ["NOTE-BLUE-01", "NOTE-BLACK-01"]),
]

for kind, name, sort, products in results:
    for position, sku in enumerate(products, start=1):
        if sku == "NOTE-BLUE-01":
            print(checkedAt, kind, name, sort, sku, position)
```

`enumerate`에 `start=1`을 넣어서 첫 상품부터 1, 2 순서대로 번호를 매겼다. 결과를 보면 검색 쪽은 2, 카테고리 쪽은 1이 나온다. 파란 줄노트만 먼저 걸러 놓고 번호를 매기면 두 군데 다 1이 나온다. 상품이 한 개씩밖에 안 남으니까 당연하다.

참고로 위 예제에서 검색 결과가 두 번째라는 건 내가 조회했을 때 두 번째로 나왔다는 얘기다. 그 쇼핑몰에서 두 번째로 많이 팔린 상품인지는 여기서 알 수 없다.

## 어제는 몇 위였나

어제 검색했을 때는 파란 줄노트가 첫 번째였다고 하자. 오늘 노트 카테고리에서 첫 번째로 나왔으니 그대로 1위라고 적어 놓으면 될까? 똑같이 줄노트로 검색해서 비교하면 어제보다 한 칸 내려갔다.

그래서 엑셀에 조회한 날짜하고 상품명만 있으면 나중에 다시 확인하기가 좀 애매하다. 위 소스에서는 예시로 한 번에 조회 시간을 찍었는데 검색어를 여러 개 넣고 순서대로 수집하는 경우에는 각 검색 결과를 읽은 시각을 따로 남겨 두는 게 좋다.

만약 상위 10개까지만 수집했는데 어제 10번째였던 상품이 오늘 안 보이면 어떻게 적으면 될까? 11번째에 있는지 아예 검색이 안 되는지는 더 내려가 봐야 안다. 일단 이 파일에 적을 수 있는 건 상위 10개 안에 없다는 것까지다.

## 참고 문서

[Python enumerate로 순서와 값을 같이 가져오기](https://docs.python.org/ko/3/library/functions.html#enumerate)

[Python datetime과 시간대 정보](https://docs.python.org/ko/3/library/datetime.html#aware-and-naive-objects)
