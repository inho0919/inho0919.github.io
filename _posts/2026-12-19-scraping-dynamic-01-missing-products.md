---
title: "화면에는 상품이 있는데 HTML에는 없다"
description: "마케터가 보내 준 화면에는 분명히 파란 줄노트가 있다. 근데 같은 주소로 내가 조회하면 0건이다."
date: "2026-12-19 01:15:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Dynamic)"
series_order: 1
diagram:
  src: /assets/images/scraping/scraping-dynamic-01-missing-products.svg
  alt: "문서 응답의 빈 상품 목록에 자바스크립트가 파란 줄노트와 검은 줄노트를 추가한 모습을 비교한다."
  notes:
    - label: "문서 응답"
      text: "내려받은 HTML에 상품 목록을 넣을 ul 태그만 있다."
    - label: "스크립트 실행 후"
      text: "브라우저가 목록에 li 태그를 두 개 추가하면 줄노트가 보인다."
---

혹시나 해서 마케터한테 받은 주소를 그대로 복사해서 내 PC에서 열어 봤다. 파란 줄노트하고 검은 줄노트가 다 나온다.

이럴 때는 어느 쪽에서 0건이 나온 건지를 봐야 한다. 앞에서 사용했던 가상의 문구 쇼핑몰 Kapship에 이런 상황을 만들어 놨다.

## 상품 목록 두 개를 비교해 보자

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

정적 수집에서 사용한 문구점하고 같은 파일이다. 이미 실행 중이면 그대로 쓰면 된다. 처음이라면 압축을 풀고 `index.html`이 있는 실습 폴더에서 터미널을 열어 아래 명령어를 실행한다. 파이썬 3이 설치돼 있어야 한다.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

터미널은 켜 놓고 크롬에서 아래 두 주소로 각각 접속해 보면 된다. 실습이 다 끝나면 서버를 실행한 터미널에서 `Ctrl+C`를 누르면 된다.

```text
http://127.0.0.1:8000/list.html
http://127.0.0.1:8000/dynamic.html
```

둘 다 파란 줄노트하고 검은 줄노트가 나온다. 다만 두 번째 주소로 접속하면 상품이 약간 늦게 뜬다. 그럼 다른 터미널을 열고 `python -m pip install requests beautifulsoup4`로 라이브러리를 설치한 다음, 같은 조건으로 주소만 바꿔서 돌려 보자.

```python
import requests
from bs4 import BeautifulSoup

for page in ("list.html", "dynamic.html"):
    response = requests.get("http://127.0.0.1:8000/" + page, timeout=5)
    response.raise_for_status()
    soup = BeautifulSoup(response.content, "html.parser")
    print(page, len(soup.select("#products li.product")))
```

`list.html`은 2건, `dynamic.html`은 0건이 나온다. 여기서 헷갈리는 게 두 번째 페이지에서 파란 줄노트에 마우스 우클릭을 하고 검사를 눌러 보면 `li` 태그에 `product`라는 클래스도 정상적으로 들어가 있다.

{% include tech-diagram.html diagram=page.diagram %}

## 내가 파이썬으로 받아 온 건 어디서 볼 수 있나

크롬에서 F12를 눌러 개발자 도구를 열고 Network 탭을 누른 상태에서 두 번째 페이지를 새로고침한다. Doc으로 걸러서 `dynamic.html`을 클릭하고 Response 쪽에서 `id="products"`를 찾아보자. 다른 속성을 생략하면 아래와 같다.

```html
<ul id="products"></ul>
```

이제 Elements 탭에서 같은 `ul` 태그를 열어 보자. 여기는 하위에 상품이 두 개가 들어가 있다. 처음에 쇼핑몰에서 보내 준 HTML에는 목록을 넣을 자리만 만들어 놨고 이후에 브라우저에서 자바스크립트를 실행하면서 그 자리에 상품을 추가했다. 브라우저에서 현재 보고 있는 이 문서 구조를 DOM이라고 한다.

참고로 응답 내용 전체에서 상품명만 검색하면 자바스크립트에 적어 놓은 글자까지 검색될 수 있다. 내가 찾는 건 `파란 줄노트`라는 글자가 있는지 여부가 아니라 위에 적은 `ul` 하위에 상품별로 `li` 태그가 있는지다.

## 좀 기다렸다가 읽으면 되는 거 아닌가?

그럼 위 소스에서 `requests.get`으로 받아 놓고 한 5초 있다가 BeautifulSoup으로 읽으면 될까?

`response.content`에는 아까 내려받은 내용이 그대로 들어 있다. 5초 동안 크롬 쪽에 상품이 떴다고 해서 파이썬에서 이미 받아 놓은 내용까지 바뀌진 않는다.

아까 Network에서 Doc으로 걸어 놨던 걸 Fetch/XHR로 바꿔 보면 `products.json`이라는 파일이 하나 보인다. 정적 수집 9편에서 봤던 그 파일이다. 상품명만 필요하면 이 파일을 읽어도 되는데 마케터가 보고 있는 화면에 상품이 실제로 두 개 다 떴는지는 어떻게 확인할까? 이번에는 소스에서 직접 크롬을 열어서 확인해 보려고 한다.

## 참고 문서

[크롬 개발자 도구에서 응답 내용 확인하기](https://developer.chrome.com/docs/devtools/network)

[크롬 개발자 도구에서 DOM 확인하기](https://developer.chrome.com/docs/devtools/dom)
