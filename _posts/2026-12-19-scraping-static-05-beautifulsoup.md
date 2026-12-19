---
title: "BeautifulSoup으로 HTML 파싱하기"
description: "조회된 상품은 두 개인데 상품명을 출력해 보니 파란 줄노트가 두 번 나온다."
date: "2026-12-19 01:21:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Static)"
series_order: 5
diagram:
  src: /assets/images/scraping/scraping-static-05-beautifulsoup.svg
  alt: "문서 전체에서 첫 상품명만 찾으면 파란 줄노트가 두 번 나온다. 상품별로 찾으면 검은 줄노트도 나온다."
  notes:
    - label: "문서 기준"
      text: "반복문 안에서도 문서 전체에 대고 첫 상품명을 찾으면 같은 값이 나온다."
    - label: "상품 기준"
      text: "두 번째 상품을 처리할 때는 두 번째 li 안에 있는 이름을 읽는다."
---

상품번호까지 같이 찍어 보면 아래와 같다.

```text
NOTE-BLUE-01 파란 줄노트
NOTE-BLACK-01 파란 줄노트
```

Kapship에 등록한 상품 중에 `NOTE-BLACK-01`은 검은 줄노트다. 일단 브라우저에서 검은 줄노트에 마우스 우클릭하고 검사를 눌러 보자. 상품명도 검은 줄노트로 잘 들어가 있고 위쪽에 있는 `li` 태그의 `data-id` 값도 `NOTE-BLACK-01`로 되어 있다. 그럼 소스에서 뭘 잘못 가져온 거다.

## BeautifulSoup으로 HTML 읽어 오기

이전 글에서 Requests로 받아온 HTML을 출력해 보면 상품 외에도 메뉴라든지 기타 태그들이 같이 딸려 온다. 여기서 상품에 해당하는 부분만 따로 뽑아내려면 일단 어디서부터 어디까지가 상품 하나인지 알아야 한다.

문구점의 경우 `id`가 `products`인 `ul` 태그 안에 상품 수만큼 `li` 태그가 들어가 있다. 중간에 이미지하고 가격 등은 빼고 상품명만 남겨 보면 아래와 같다.

```html
<ul id="products">
  <li class="product" data-id="NOTE-BLUE-01">
    <a href="/products/NOTE-BLUE-01.html">
      <span class="name">파란 줄노트</span>
    </a>
  </li>
  <li class="product" data-id="NOTE-BLACK-01">
    <a href="/products/NOTE-BLACK-01.html">
      <span class="name">검은 줄노트</span>
    </a>
  </li>
</ul>
```

파이썬에서 이 구조대로 태그를 찾아다닐 수 있게끔 BeautifulSoup으로 HTML을 파싱했다. 설치할 때는 `python -m pip install beautifulsoup4`라고 하고 막상 소스에서 불러올 때는 `bs4`라고 적는다.

```python
import requests
from bs4 import BeautifulSoup

url = "http://127.0.0.1:8000/list.html"
response = requests.get(url, timeout=(3, 5))
response.raise_for_status()
soup = BeautifulSoup(response.content.decode("utf-8"), "html.parser")

products = soup.select("#products > li.product")
for product in products:
    name = soup.select_one(".name")
    print(product["data-id"], name.get_text(strip=True))
```

맨 위에 적어 놨던 결과가 나오는 소스다. `#products`에서 `#`은 id를, `li.product`에서 점 뒤에 있는 `product`는 클래스명을 의미한다. `>`는 바로 밑에 있는 자식 태그를 찾을 때 사용한다. 여기까지는 의도했던 대로 `li` 태그 두 개를 가져왔다. 상품번호는 이 태그에 붙어 있는 속성값이라 `product["data-id"]`로 바로 꺼내 쓸 수 있다. 근데 그 밑에서 상품명을 찾아오는 부분을 한번 보자.

{% include tech-diagram.html diagram=page.diagram %}

## 두 번째 상품을 읽는데 왜 또 파란 줄노트가 나오나

`select_one`은 조건에 맞는 태그 중에 첫 번째 걸 가져온다. 위 소스에선 반복문을 몇 번 돌든 간에 `soup`에서 상품명을 찾는다. 매번 문서 처음부터 뒤져서 제일 먼저 나오는 파란 줄노트를 가져오게 된다.

상품번호는 제대로 나오고 있었다. 상품번호 가져올 때처럼 상품명도 지금 읽고 있는 `product` 내에서 찾으면 된다. 반복문 부분만 아래와 같이 바꿔 주면 된다.

```python
for product in products:
    name = product.select_one(".name")
    print(product["data-id"], name.get_text(strip=True))
```

다시 실행하면 두 번째 줄에 `NOTE-BLACK-01 검은 줄노트`가 나온다.

사실 여기서 가격만 출력해 봤으면 잘못 가져왔는지도 몰랐을 거다. 예제에 있는 파란 줄노트하고 검은 줄노트가 둘 다 12,000원이다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Beautiful Soup에서 CSS 선택자로 태그 찾기](https://www.crummy.com/software/BeautifulSoup/bs4/doc/#css-selectors)

[HTML에서 data 속성 사용하기](https://developer.mozilla.org/ko/docs/Web/HTML/How_to/Use_data_attributes)
