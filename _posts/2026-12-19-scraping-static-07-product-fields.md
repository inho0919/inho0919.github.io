---
title: "상품 목록에서 상품명, 가격, 이미지 추출하기"
description: "파란 줄노트하고 검은 줄노트 둘 다 12,000원인데 파란 줄노트만 15,000원으로 수집됐다."
date: "2026-12-19 01:19:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Static)"
series_order: 7
diagram:
  src: /assets/images/scraping/scraping-static-07-product-fields.svg
  alt: "목록에서 상품번호와 상품명, 판매가, 이미지 경로를 찾아 상품 한 건에 담는다."
  notes:
    - label: "가격"
      text: "정상가 15,000원은 빼고 판매가에서 원과 쉼표를 지운다."
    - label: "이미지"
      text: "이미지 경로는 목록 페이지 주소와 합쳐서 전체 주소로 저장한다."
---

브라우저에서 해당 상품을 확인해 보면 15,000원이라는 금액이 있긴 있다. 금액 가운데에 줄이 그어져 있고 그 옆에 12,000원이라고 되어 있다. 일단 마케터가 요청한 게 정상가인지 판매가인지부터 확인해야 한다.

## 금액이 두 개 있는 상품하고 하나만 있는 상품

Kapship 상품 목록에서 가격에 해당하는 부분만 따로 가져왔다.

```html
<del>15,000원</del>
<strong class="price">12,000원</strong>
```

위에는 파란 줄노트고 아래는 검은 줄노트다.

```html
<strong class="price">12,000원</strong>
```

이번에 요청받은 건 판매가다. 상품에 적혀 있는 금액 중에 첫 번째 걸 가져오게끔 하면 검은 줄노트는 맞고 파란 줄노트는 틀린다. 그렇다고 두 번째 걸 가져오면 검은 줄노트는 가져올 게 없다.

두 상품을 같이 놓고 보면 그나마 간단하다. 할인 여부에 관계없이 여기서는 클래스명이 `price`인 `strong` 태그 안에 판매가가 들어 있다.

{% include tech-diagram.html diagram=page.diagram %}

## 상품별로 한 줄씩 만들기

이번엔 상품명하고 판매가 외에 이미지 주소도 필요하다. `img` 태그를 보면 `alt`에는 파란 줄노트라고 적혀 있고 `src` 쪽에 이미지 주소가 들어가 있다. 상품을 클릭했을 때 이동하는 주소하고 헷갈릴 수 있는데 그건 `img`를 감싸고 있는 `a` 태그의 `href`에 있다. 나중에 마케터가 특정 상품 가격이 이상하다고 했을 때 찾아볼 수 있게끔 상품번호도 같이 넣었다.

```python
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

url = "http://127.0.0.1:8000/list.html"
response = requests.get(url, timeout=(3, 5))
response.raise_for_status()
soup = BeautifulSoup(response.content.decode("utf-8"), "html.parser")

rows = []
for product in soup.select("#products > li.product"):
    sku = product["data-id"]
    name = product.select_one(".name")
    price = product.select_one("strong.price")
    image = product.select_one("img[src]")
    if name is None or price is None or image is None:
        raise ValueError(f"{sku} 상품 정보 확인 필요")

    amount = price.get_text(strip=True)
    src = image["src"].strip()
    if not src:
        raise ValueError(f"{sku} 이미지 주소 누락")

    rows.append({
        "id": sku,
        "name": name.get_text(strip=True),
        "price": int(amount.removesuffix("원").replace(",", "")),
        "image": urljoin(response.url, src),
    })

for row in rows:
    print(row)
```

파이썬 3.9 이상에서 실행하면 된다. `12,000원`에서 뒤에 있는 원하고 중간에 있는 쉼표를 빼고 숫자로 변환했다. 예를 들어 가격 부분에 일시 품절이라고만 적혀 있으면 숫자로 변환할 때 에러가 난다. 이걸 임의로 0원으로 넣어서 전달하면 나중에 파일만 봐서는 0원짜리 상품인지 가격을 못 가져온 건지 알 수가 없다.

## 이미지 주소를 그대로 복사했는데 안 열린다

파란 줄노트의 `img` 태그에서 `src`를 가져오면 아래와 같다.

```text
/images/NOTE-BLUE-01.svg
```

마케터한테 이 값만 전달하면 어디에 있는 images 폴더인지 알 수가 없다. 위 소스에서는 `urljoin`을 사용해서 목록 주소를 기준으로 이미지의 전체 주소를 구했다.

```text
http://127.0.0.1:8000/images/NOTE-BLUE-01.svg
```

그냥 목록 주소 맨 뒤에 붙였으면 중간에 `list.html/images`가 들어갔을 거다. `src`가 슬래시로 시작하니 여기서는 포트 번호인 8000까지만 남고 그 뒤에 이미지 경로가 붙었다.

참고로 이건 실습이라서 내 PC에서 문구점을 띄워 놓고 확인한 주소다. 이대로 다른 사람한테 전달하면 그 사람 PC에 접속하게 된다. 실제로 파일을 전달할 때는 받는 쪽에서도 열어 볼 수 있는 쇼핑몰 이미지 주소인지 확인해야 한다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[파이썬 urljoin으로 전체 주소 만들기](https://docs.python.org/ko/3/library/urllib.parse.html#urllib.parse.urljoin)

[HTML img 태그의 src와 alt 속성](https://developer.mozilla.org/ko/docs/Web/HTML/Reference/Elements/img)
