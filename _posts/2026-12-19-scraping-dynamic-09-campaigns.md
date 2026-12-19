---
title: "기획전과 카테고리별 상품 목록 수집하기"
description: "파란 줄노트가 엑셀에 두 번 들어갔다. 하나를 지우려고 보니까 하나는 개학 기획전에서 가져왔고 나머지 하나는 노트 카테고리에서 가져왔다."
date: "2026-12-19 01:07:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 9
diagram:
  src: /assets/images/scraping/scraping-dynamic-09-campaigns.svg
  alt: "파란 줄노트가 개학 기획전과 노트 카테고리에 모두 있다. 두 페이지의 상품 수를 더하면 네 건이고 상품 종류는 세 개다."
  notes:
    - label: "기획전"
      text: "파란 줄노트와 빨간 볼펜을 개학 행사에 올렸다."
    - label: "카테고리"
      text: "파란 줄노트를 한 줄 지우면 노트 카테고리에는 검은 줄노트만 남는다."
---

상품 조회 관련해서 작업했던 것 중에 마케터가 직접 기획전 URL을 입력하는 게 있었다. 해당 페이지에 어떤 상품들이 들어가 있는지 확인하는 용도다. 반대로 매번 조회할 페이지가 정해져 있으면 굳이 주소를 입력할 필요 없이 버튼을 누르면 바로 조회가 되게끔 했다.

그럼 기획전 주소하고 카테고리 주소를 같이 받아서 한 파일에 넣어 달라고 하면 어떻게 하면 될까?

## 두 페이지에 다 들어가 있는 상품

이번에는 실습용 문구점의 개학 기획전에서 상품 구성이 바뀌었다고 하자. 파란 줄노트하고 빨간 볼펜을 행사 상품으로 올려 놨다. 노트 카테고리에는 기존에 판매하고 있던 검은 줄노트하고 파란 줄노트가 그대로 있다.

| 조회한 페이지 | 상품 코드 | 상품명 |
| --- | --- | --- |
| 개학 기획전 | NOTE-BLUE-01 | 파란 줄노트 |
| 개학 기획전 | PEN-RED-01 | 빨간 볼펜 |
| 노트 카테고리 | NOTE-BLACK-01 | 검은 줄노트 |
| 노트 카테고리 | NOTE-BLUE-01 | 파란 줄노트 |

앞에서 더보기 버튼을 눌렀을 때는 상품을 다 띄워 놓고 한 번만 가져왔다. 이번엔 서로 다른 두 페이지에서 한 번씩 가져왔는데도 파란 줄노트가 두 줄이다. 일단 첫 번째 것만 남기고 마지막 줄을 빼 봤다. 근데 이 파일을 열어서 노트 카테고리로 필터를 걸어 보면 검은 줄노트밖에 안 나온다.

{% include tech-diagram.html diagram=page.diagram %}

## 어떤 걸 중복으로 볼 건가

아래는 각 페이지에서 상품 코드를 가져온 다음부터다. 한 페이지 내에서는 같은 상품이 여러 번 나와도 한 번씩만 보여 달라고 했다고 하자. 테스트하려고 개학 기획전 맨 밑에 파란 줄노트를 하나 더 넣었다.

```python
from collections import defaultdict

pages = {
    "개학 기획전": ["NOTE-BLUE-01", "PEN-RED-01", "NOTE-BLUE-01"],
    "노트 카테고리": ["NOTE-BLACK-01", "NOTE-BLUE-01"],
}

seen = set()
byProduct = defaultdict(list)

for page, products in pages.items():
    for sku in products:
        if (page, sku) in seen:
            continue
        seen.add((page, sku))
        byProduct[sku].append(page)
        print(page, sku)

print(len(seen), len(byProduct))
print(byProduct["NOTE-BLUE-01"])
```

개학 기획전에서 두 번째로 나온 파란 줄노트는 건너뛴다. 근데 노트 카테고리에서 다시 나온 파란 줄노트는 앞에 붙어 있는 페이지명이 다르니 그대로 들어간다. 그래서 페이지별로 출력된 건 총 4건이고 상품 코드만 가지고 세어 보면 3개다.

예제에서는 페이지가 두 개밖에 없어서 한글로 적어 놨다. 만일 작년 개학 기획전하고 올해 개학 기획전의 이름이 같다면 둘을 구분할 수 있게끔 기획전 번호를 같이 받아 두면 된다.

## 그럼 엑셀은 몇 줄로 주나

마케터가 기획전별로 어떤 상품이 들어갔는지 확인할 거면 위 표대로 네 줄을 주면 된다. 반대로 상품별로 한 줄씩만 주고 어느 페이지에 들어가 있는지 옆에 적어 달라고 하면 `byProduct`에 있는 값을 쓰면 된다. 파란 줄노트 옆에 개학 기획전하고 노트 카테고리가 같이 나온다.

만약 다음 행사 때 파란 줄노트가 기획전에서 빠졌다고 하자. 노트 카테고리에는 아직 남아 있다. 상품 코드 세 개만 따로 가지고 있으면 어제하고 오늘하고 똑같아서 어느 상품이 행사에서 빠졌는지 알 수가 없다.

## 참고 문서

[Python set에서 중복된 값 처리하기](https://docs.python.org/ko/3/library/stdtypes.html#set-types-set-frozenset)

[Python defaultdict로 같은 키에 여러 값 모으기](https://docs.python.org/ko/3/library/collections.html#collections.defaultdict)
