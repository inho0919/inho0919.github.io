---
title: "Requests와 Selenium을 같이 사용하는 방법"
description: "줄노트 원산지를 가져오려고 상세 페이지에 들어가 봤는데 여기서는 파이썬으로 주소만 호출해도 원산지가 잘 나온다."
date: "2026-12-19 01:04:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 12
diagram:
  src: /assets/images/scraping/scraping-dynamic-12-requests-selenium.svg
  alt: "Selenium으로 목록에서 찾은 두 링크를 Requests로 각각 요청해 상세 페이지의 원산지를 읽는 예제다."
  notes:
    - label: "목록 조회"
      text: "브라우저에 상품이 나온 뒤 각 상품의 링크를 가져온다."
    - label: "상세 조회"
      text: "목록에서 못 찾은 원산지가 상세 페이지의 HTML에 있는지 본다."
---

앞에서 상품 목록을 가져올 때는 처음에 받아 온 HTML에 상품이 없었다. 그래서 크롬을 띄우고 상품이 나올 때까지 기다렸다.

근데 그 쇼핑몰에 있는 모든 페이지를 똑같이 만들어 놨을까?

## 상세 페이지 소스부터 한번 보자

문구점에서 파란 줄노트를 클릭한 다음 페이지 소스 보기를 눌러서 원산지를 찾아보자. 실습 파일에는 아래와 같이 넣어 놨다.

```html
<dt>원산지</dt><dd id="origin">대한민국</dd>
```

이러면 해당 상품의 상세 페이지 주소만 알면 된다. 목록에서 상품별로 주소를 받아 오고 해당 주소를 Requests로 호출한 다음 BeautifulSoup으로 원산지를 가져와 보자.

{% include tech-diagram.html diagram=page.diagram %}

## 크롬을 껐는데도 상세 페이지를 가져오나

정적 수집 때 썼던 `requests`하고 `beautifulsoup4`, 동적 수집에서 사용했던 `selenium`을 설치한 상태에서 실행하면 된다. 예제의 상품 상세 페이지는 별도 로그인이 필요 없고 내 PC에서 실행한 문구점만 호출하게 해 놨다.

```python
import requests
from bs4 import BeautifulSoup
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

baseUrl = "http://127.0.0.1:8000"
links = []

with webdriver.Chrome() as driver:
    driver.get(baseUrl + "/dynamic.html")
    items = WebDriverWait(driver, 10).until(
        lambda d: d.find_element(By.CSS_SELECTOR, '#products[data-state="done"]')
    )
    for row in items.find_elements(By.CSS_SELECTOR, "li.product"):
        sku = row.get_dom_attribute("data-id")
        url = row.find_element(By.TAG_NAME, "a").get_property("href")
        if not url.startswith(baseUrl + "/products/"):
            raise ValueError("상품 주소 확인 필요")
        links.append((sku, url))

for sku, url in links:
    res = requests.get(url, timeout=5, allow_redirects=False)
    if res.status_code != 200:
        raise ValueError(f"{sku} 응답 확인 필요 {res.status_code}")
    soup = BeautifulSoup(res.content.decode("utf-8"), "html.parser")
    detail = soup.select_one(".detail")
    if detail is None or detail.get("data-id") != sku:
        raise ValueError(f"{sku} 상품번호 확인 필요")
    origin = detail.select_one("#origin")
    if origin is None or not origin.get_text(strip=True):
        raise ValueError(f"{sku} 원산지 확인 필요")
    print(sku, origin.get_text(strip=True))
```

`with` 아래쪽을 보면 원산지를 가져오기도 전에 들여쓰기가 끝난다. 이때 크롬은 이미 종료됐다. 그래도 `links`를 출력해 보면 상품번호하고 상세 페이지 주소가 두 쌍 남아 있다.

여기서 `a` 태그 자체를 담아 놓고 크롬을 닫은 다음에 `href`를 달라고 하면 안 된다. 아까 열어 놓았던 브라우저에서 다시 조회해야 하는데 이미 닫아 버렸다. 그래서 미리 주소까지 문자열로 받아 뒀다.

## 주소를 잘못 걸어 놨으면?

정상적으로 실행하면 아래와 같이 나온다.

```text
NOTE-BLUE-01 대한민국
NOTE-BLACK-01 일본
```

만약 문구점에서 검은 줄노트 이미지에도 파란 줄노트 링크를 걸어 놨다고 하자. 두 번째 주소도 접속은 잘되고 원산지도 잘 나온다. 근데 그대로 엑셀에 넣어 주면 둘 다 대한민국이다. 그래서 상세 페이지에 들어 있는 상품번호까지 대조했다.

참고로 이 문구점은 줄노트 목록을 `products.json`으로도 제공한다. 상품번호하고 기본 정보만 있으면 되는 작업이라면 정적 수집 9편에서 했던 식으로 파일만 받아 오면 된다. 여기서는 목록에서만 상세 주소를 받을 수 있다고 가정하고 두 가지를 같이 써 봤다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Selenium에서 HTML 속성과 브라우저 속성 읽기](https://www.selenium.dev/selenium/docs/api/py/selenium_webdriver_remote/selenium.webdriver.remote.webelement.html)

[Requests에서 응답 코드와 주소 이동 확인하기](https://requests.readthedocs.io/en/latest/user/quickstart/)
