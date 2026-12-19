---
title: "HTML 대신 JSON으로 상품 정보를 받을 수 있다면?"
description: "파란 줄노트 가격을 가져오려고 HTML을 한참 보고 있었는데 쇼핑몰 쪽에서 상품 정보를 JSON으로도 줄 수 있다고 한다."
date: "2026-12-19 01:17:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Static)"
series_order: 9
diagram:
  src: /assets/images/scraping/scraping-static-09-product-json.svg
  alt: "HTML에서는 price 클래스의 12,000원 문구를 읽고 JSON에서는 price 항목의 숫자 12000을 읽는다."
  notes:
    - label: "HTML"
      text: "문구점에서 화면에 표시해 둔 가격을 읽으면 쉼표와 원이 같이 나온다."
    - label: "JSON"
      text: "파란 줄노트가 들어 있는 첫 번째 항목에서 숫자로 된 가격을 꺼낸다."
---

피드 설명할 때 CSV, TSV, XML하고 같이 얘기했던 JSON이다. 이번엔 Kapship 문구점에서 줄노트 상품 정보만 따로 JSON 파일로 제공해 줬다고 가정해 보자.

## 파란 줄노트 한 건만 보면

실습 파일에 있는 `products.json`을 열어 보면 `items` 안에 상품이 두 개 들어 있다. 이 중에 파란 줄노트만 남겨 놓으면 아래와 같다.

```json
{
  "items": [
    {
      "id": "NOTE-BLUE-01",
      "name": "파란 줄노트",
      "price": 12000,
      "stock": 8,
      "image": "/images/NOTE-BLUE-01.svg"
    }
  ]
}
```

HTML에서 상품 가격을 가져올 때는 정상가 15,000원하고 판매가 12,000원 중에 어느 쪽을 가져올지 확인하고 해당 태그에서 값을 꺼냈다. 거기서 쉼표하고 원을 빼 주니 `12000`이 나왔다. 여기선 `price`에 처음부터 `12000`이 들어가 있다.

그럼 다른 쇼핑몰에서도 `price`를 가져오면 될까? 이게 정상가로 들어가 있고 실제로 판매하는 가격은 다른 항목에 들어가 있을 수도 있다. 검은 줄노트는 할인을 안 하고 있어 어느 쪽을 가져와도 가격이 같다. 그래서 이런 건 할인이 들어간 파란 줄노트로 확인해 보는 게 편하다.

{% include tech-diagram.html diagram=page.diagram %}

## JSON으로 받아서 상품 정보 가져오기

```python
from urllib.parse import urljoin

import requests

url = "http://127.0.0.1:8000/products.json"
res = requests.get(url, timeout=5)
res.raise_for_status()
data = res.json()

for item in data["items"]:
    print(item["id"], item["name"], item["price"], item["stock"])
    print(urljoin(res.url, item["image"]))
```

`res.json()`까지 실행하고 `print(data["name"])`을 찍어 보면 `KeyError`가 난다. 파일을 열어 보면 분명히 `name`이 있는데 왜 에러가 날까?

맨 바깥쪽에 있는 건 `items` 하나다. `data["items"]`를 찍으면 대괄호 안에 파란 줄노트하고 검은 줄노트가 같이 나온다. 첫 번째 상품명만 확인하려면 `data["items"][0]["name"]`으로 한 단계씩 들어가면 된다. 위 소스에서는 두 개 다 필요해서 `for`문을 돌렸다.

## 재고가 없는 건가, 재고 값이 없는 건가

이번엔 파란 줄노트가 다 팔려서 `stock` 값이 0으로 바뀌었다고 하자. 이것하고 아예 `stock` 항목 자체가 빠진 경우를 비교해 보자.

```python
for item in [{"stock": 0}, {}]:
    print(item.get("stock", 0), item.get("stock"))
```

첫 줄은 `0 0`이고 두 번째 줄은 `0 None`이다. `get`으로 값을 가져올 때 항목이 없으면 0으로 달라고 해 놨더니 둘 다 0으로 나온다. 이대로 품절 여부를 체크하면 재고를 전달받지 못한 상품까지 품절로 표시된다. 품절 상품만 따로 뽑아 달라는 요청이면 이런 상품은 재고 확인이 필요하다고 따로 빼 두는 게 맞겠다.

그리고 앞에서 문구류 전체를 조회했을 때는 볼펜까지 네 건이 나왔는데 여기서는 줄노트만 두 건이다. 이 파일을 가지고 볼펜 두 개가 품절됐는지 확인할 수 있을까? 처음부터 줄노트만 받았으니 볼펜은 파일에 들어 있을 리가 없다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Requests에서 JSON 응답 읽기](https://requests.readthedocs.io/en/latest/user/quickstart/#json-response-content)

[Python에서 JSON을 읽었을 때의 자료형](https://docs.python.org/ko/3/library/json.html)
