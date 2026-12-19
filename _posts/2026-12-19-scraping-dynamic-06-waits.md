---
title: "페이지가 로딩될 때까지 얼마나 기다려야 할까?"
description: "상품이 두 개밖에 없는 페이지를 열었는데 수집된 건 0개다. 근데 브라우저를 안 닫고 그대로 놔두면 상품 두 개가 다 보인다."
date: "2026-12-19 01:10:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 6
diagram:
  src: /assets/images/scraping/scraping-dynamic-06-waits.svg
  alt: "페이지를 열면 목록은 비어 있다. 실습에서는 약 0.6초가 지나 상품 두 개가 나오면 조회 완료로 표시한다."
  notes:
    - label: "기다릴 조건"
      text: "실습에서는 목록의 data-state 값이 done으로 바뀌는 시점을 기다린다."
    - label: "대기 시간"
      text: "10초를 줬어도 그전에 조건이 맞으면 바로 조회를 진행한다."
---

소스에 상품명을 출력하는 부분이 있다. 그 바로 앞에 중단점을 찍어 놓고 한 줄씩 실행해 보면 또 정상적으로 나온다. 그럼 아까하고 지금하고 뭐가 다른 걸까?

이번에는 Kapship 문구점에서 상품 목록을 일부러 좀 늦게 띄우게끔 해 놨다. 실습용 파일 중 `dynamic.html`을 열어 보면 된다.

## 상품 목록이 나올 때까지 기다렸는데?

일단 상품 목록이 들어가는 태그는 아래와 같다.

```html
<ul id="products"></ul>
```

브라우저에서 위 태그를 찾고 그 안에 있는 `li` 태그를 전부 가져오게끔 했다. 이때 `ul`을 못 찾으면 에러가 나겠지만 위와 같이 `ul`은 있고 그 안에 상품이 하나도 없으면 `find_elements`의 결과는 빈 리스트다. 이걸 가지고 반복문을 돌리면 그냥 아무것도 안 하고 끝난다.

실습 페이지에서는 약 0.6초 뒤에 파란 줄노트하고 검은 줄노트를 넣는다. 소스 한 줄씩 실행하면서 현재 어떤 값이 들어가 있는지 확인하는 사이에 이미 0.6초가 지난 거다.

{% include tech-diagram.html diagram=page.diagram %}

## 그럼 1초만 기다리면 되나

위에 내가 0.6초라고 적어 놨으니 일단 `time.sleep(1)`을 넣고 돌려 볼 수는 있다. 근데 실제 요청이 들어왔을 때 마케터가 상품이 몇 초 뒤에 나오는지도 같이 알려 주는 건 아니다. 같은 사이트에서도 금방 나올 때가 있고 한참 걸릴 때가 있다.

예를 들어 상품이 1개 이상 나오면 다음 작업을 진행한다고 하자. 근데 검색어를 잘못 입력해서 검색 결과가 없는 경우에는 어떻게 될까? 그럼 아무리 기다려도 첫 번째 상품이 안 나온다.

그래서 실습 페이지에서는 상품을 다 넣고 나면 아까 `ul`에 `data-state="done"`을 추가하게끔 했다. 상품이 없는 경우에도 조회가 끝나면 같은 값을 준다고 가정하자.

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

with webdriver.Chrome() as driver:
    driver.get("http://127.0.0.1:8000/dynamic.html")
    products = WebDriverWait(driver, 10).until(
        lambda d: d.find_element(By.CSS_SELECTOR, '#products[data-state="done"]')
    )
    for item in products.find_elements(By.CSS_SELECTOR, ".name"):
        print(item.text)
```

위 소스의 10은 10초 동안 무조건 기다리라는 얘기가 아니다. 중간에 해당 태그를 찾으면 바로 그다음 줄부터 실행한다. 정해 놓은 시간 안에 못 찾으면 `TimeoutException`이 발생한다.

## 수집 결과가 0개라고 얘기해도 되나

위 예제는 내가 페이지를 만들었으니까 조회가 끝났는지 바로 알 수 있다. 다른 쇼핑몰을 열어 보면 저런 속성이 없을 수도 있다. 그럴 땐 검색이 되는 단어하고 안 되는 단어를 각각 넣어 본다. 전자는 상품이 쭉 나오고 후자는 ‘검색 결과가 없습니다’라는 문구가 뜬다고 하면 두 경우를 구분해서 기다릴 수 있다.

두 가지 다 안 나온 상태에서 기다리다 끝난 건 조회 결과가 몇 개인지 아직 모르는 거다. 여기서 에러 처리한다고 빈 리스트를 넘겨 버리면 처음에 상품을 하나도 못 가져왔을 때하고 똑같아진다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Selenium에서 페이지를 기다리는 방법](https://www.selenium.dev/documentation/webdriver/waits/)

[Python WebDriverWait의 until 사용법](https://www.selenium.dev/selenium/docs/api/py/selenium_webdriver_support/selenium.webdriver.support.wait.html)
