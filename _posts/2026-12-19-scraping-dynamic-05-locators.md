---
title: "XPath와 CSS Selector로 원하는 요소 찾기"
description: "파란 줄노트가 얼마인지 확인해 달라고 했는데 15,000원하고 12,000원 두 개가 다 나온다."
date: "2026-12-19 01:11:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 5
diagram:
  src: /assets/images/scraping/scraping-dynamic-05-locators.svg
  alt: "같은 상품 안에서 CSS 선택자와 XPath로 판매가를 찾았다. 두 조건 모두 12,000원이 적힌 strong을 찾는다."
  notes:
    - label: "CSS"
      text: "price 클래스가 붙어 있는 요소를 찾는다."
    - label: "XPath"
      text: "현재 상품 안에서 class 값이 price인 strong을 찾는 예제다."
---

가상의 문구점 Kapship에서 파란 줄노트는 정가가 15,000원이고 지금은 할인해서 12,000원에 판매하고 있다. 마케터한테 물어보니 지금 판매하고 있는 금액으로 가져와 달라고 한다.

그럼 12,000원이라고 적혀 있는 부분을 어떻게 지정해 줘야 할까? 개발자 도구에서 금액에 해당하는 태그를 우클릭하고 Copy 쪽을 보면 Copy selector도 있고 Copy XPath도 있다.

## 일단 가격이 어디 들어 있는지 보자

실습용 문구점에서 `dynamic.html`에 접속해서 파란 줄노트 판매가에 마우스 우클릭을 하고 검사를 눌러 보자. 이미지하고 상품명 쪽은 생략했다.

```html
<li class="product" data-id="NOTE-BLUE-01">
    <del>15,000원</del>
    <strong class="price">12,000원</strong>
    <span class="stock">8권</span>
</li>
```

CSS 선택자로는 `li[data-id="NOTE-BLUE-01"] .price`라고 적어 주면 된다. `data-id`가 파란 줄노트 코드인 `li`를 찾고 그 안에서 클래스가 `price`인 태그를 찾아 달라는 얘기다. 중간에 공백 한 칸이 들어가 있다. 붙여 쓰면 `li` 자체에 `price`라는 클래스가 있어야 한다.

같은 걸 XPath로 찾으면 `//li[@data-id="NOTE-BLUE-01"]//strong[@class="price"]`라고 적을 수 있다. 여기서 `@` 뒤의 `data-id`하고 `class`는 태그에 적혀 있는 속성명이다.

{% include tech-diagram.html diagram=page.diagram %}

## 둘 중에 뭘 사용해야 하나

아래 소스는 동일한 페이지에서 두 가지 방법으로 조회한 결과를 비교한 거다.

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

with webdriver.Chrome() as driver:
    driver.get("http://127.0.0.1:8000/dynamic.html")
    item = WebDriverWait(driver, 10).until(
        lambda d: d.find_element(
            By.CSS_SELECTOR, 'li[data-id="NOTE-BLUE-01"]'
        )
    )
    print(item.find_element(By.CSS_SELECTOR, ".price").text)
    print(item.find_element(By.XPATH, './/strong[@class="price"]').text)
```

둘 다 12,000원이 나온다. 아까 적어 놓은 XPath하고 비교해 보면 앞에 점이 하나 추가돼 있다. 상품을 위에서 미리 찾아 놨기 때문에 지금 찾은 상품을 기준으로 그 안에서만 조회하려고 `.//`를 사용했다.

근데 내일 쇼핑몰 쪽에서 할인 상품은 글자를 빨갛게 표시하려고 `class="price sale"`로 변경했다고 하자. 그러면 CSS 선택자 `.price`는 그대로 조회가 되는데 위에 적은 XPath는 조회가 안 된다. 클래스에 적힌 값 전체가 `price`인 경우에만 가져오게끔 적어 놨기 때문이다.

## 상품 순서가 바뀌면?

예를 들어 줄노트를 찾을 때 `#products li:first-child .price`로 조회하면 지금은 파란 줄노트 판매가가 나온다. 근데 신상품이 하나 맨 위에 추가되면 그 상품의 판매가를 가지고 온다. 에러도 안 난다.

애초에 요청 사항이 인기 상품 1위의 판매가를 확인해 달라는 거라면 순위대로 정렬된 목록에서 처음에 있는 상품을 가져오면 된다. 근데 파란 줄노트의 판매가를 매일 확인해 달라고 했으면 순위가 바뀌더라도 파란 줄노트를 찾아야 한다. 오늘 조회했을 때 동일한 금액이 나와도 소스를 다르게 짜야 되는 이유다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Selenium에서 특정 요소 안의 하위 요소 찾기](https://www.selenium.dev/documentation/webdriver/elements/finders/)

[XPath에서 현재 위치와 하위 요소를 지정하는 방법](https://www.w3.org/TR/xpath-10/)
