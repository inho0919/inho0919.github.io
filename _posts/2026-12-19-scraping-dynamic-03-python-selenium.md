---
title: "Python Selenium으로 브라우저 제어하기"
description: "파란 줄노트하고 검은 줄노트가 각각 몇 권 남아 있는지 매일 확인해 달라는 요청이 들어왔다."
date: "2026-12-19 01:13:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 3
diagram:
  src: /assets/images/scraping/scraping-dynamic-03-python-selenium.svg
  alt: "상품 목록을 두 번 반복한다. 첫 번째 줄노트에는 8권, 두 번째 줄노트에는 7권이 남아 있다."
  notes:
    - label: "상품 목록"
      text: "find_elements로 상품 두 개를 한꺼번에 가져온다."
    - label: "개별 상품"
      text: "각 상품에서 find_element로 이름과 수량을 한 번씩 찾는다."
---

이거 두 개 확인하자고 굳이 소스를 짜야 하나 싶을 수 있다. 나도 저거 두 개만 한 번 확인해 달라고 하면 그냥 사이트 들어가서 보고 알려 줄 거 같다.

근데 다음 날 아침에 출근해서 또 확인해야 하고 오후에 광고 나가기 직전에 한 번 더 확인을 해야 한다. 내일 상품이 추가될 수도 있다. 그럼 상품 목록 주소를 가지고 들어가서 그때그때 올라와 있는 상품명하고 남은 수량을 쭉 출력해 주면 되지 않을까?

## 크롬 실행하기

일단 크롬하고 파이썬이 설치돼 있는 PC에서 진행한다. 터미널에서 아래와 같이 Selenium을 설치해 준다.

```bash
python -m pip install selenium
```

예전 소스들을 찾아보면 ChromeDriver를 별도로 다운로드받아서 경로까지 적어 놓은 경우가 있다. 여기서는 별도로 드라이버 경로를 지정하지 않는다. 필요한 드라이버가 없으면 Selenium Manager를 통해 드라이버를 찾아서 내려받을 수 있다. 때문에 문구점은 내 PC에서 띄워 놨더라도 최초 실행 시 드라이버를 받으려면 인터넷 연결이 필요할 수 있다.

## 상품명하고 재고 가져오기

앞에서 사용한 실습용 문구점은 실행해 놓고 아래 소스를 `stock.py`로 저장한다.

```python
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

driver = webdriver.Chrome()
try:
    driver.get("http://127.0.0.1:8000/dynamic.html")
    items = WebDriverWait(driver, 10).until(
        lambda d: d.find_elements(By.CSS_SELECTOR, "#products li.product")
    )
    for item in items:
        name = item.find_element(By.CSS_SELECTOR, ".name").text
        stock = item.find_element(By.CSS_SELECTOR, ".stock").text
        print(name, stock)
finally:
    driver.quit()
```

파일을 저장한 폴더에서 `python stock.py`를 실행하면 크롬이 열렸다가 닫힌다. 그럼 결과는 어디에 나오나? 방금 소스 실행한 터미널을 보면 아래와 같이 나온다.

```text
파란 줄노트 8권
검은 줄노트 7권
```

{% include tech-diagram.html diagram=page.diagram %}

## find_elements하고 find_element

처음에는 `find_elements`를 썼고 그 밑에는 뒤에 s가 빠져 있다. 상품 목록을 가져올 때는 몇 개가 있을지 모르니까 조건에 맞는 상품들을 전부 가져와서 반복문을 돌렸다. 위 예제에서는 두 번 돈다.

반복문 안에서는 `driver` 대신 `item`을 사용했다. 첫 번째 돌 때 `item`에는 파란 줄노트에 해당하는 `li`가 들어 있고 두 번째는 검은 줄노트에 해당하는 `li`가 들어 있다. 해당 상품 안에서 상품명 하나, 수량 하나를 찾아서 화면에 적혀 있는 글자를 `.text`로 가져온 거다.

정적 수집에서 BeautifulSoup으로 상품명을 가져올 때도 비슷한 얘기를 했었다. 여기서 재고 가져오는 부분만 `driver.find_element`로 바꿔서 다시 돌려 보면 어떻게 될까? 상품명은 다른데 둘 다 8권이 나온다. 매번 페이지 맨 처음에 있는 재고를 가지고 와서 그렇다. 가격으로 테스트했으면 두 개 다 12,000원이라 잘못 가져왔는지도 모를 뻔했다.

참고로 위에 `WebDriverWait`을 사용한 부분은 상품이 한 개라도 조회되면 그때 조회된 목록을 넘겨준다. 여기서는 두 개를 같이 띄워 놔서 둘 다 가져온 거고 상품이 한 개씩 추가되는 경우에는 첫 번째 상품만 가지고 끝날 수도 있다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[파이썬으로 Selenium 실행하기](https://www.selenium.dev/documentation/webdriver/getting_started/first_script/)

[Selenium Manager에서 드라이버를 찾는 방법](https://www.selenium.dev/documentation/selenium_manager/)
