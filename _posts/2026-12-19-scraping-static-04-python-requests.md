---
title: "Python Requests로 웹페이지 가져오기"
description: "아까 개발자 도구에서 복사해 놓은 상품 목록 주소를 이번에는 파이썬으로 호출해 보자."
date: "2026-12-19 01:22:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Static)"
series_order: 4
diagram:
  src: /assets/images/scraping/scraping-static-04-python-requests.svg
  alt: "list.html은 200과 상품 목록을 반환하고 listt.html은 404와 파일을 찾을 수 없다는 안내를 반환한다."
  notes:
    - label: "요청 주소"
      text: "같은 문구점이라도 파일명 한 글자에 따라 응답이 달라진다."
    - label: "응답 내용"
      text: "예제에서는 없는 주소로 요청해도 오류 안내가 HTML로 내려온다."
---

문구점에서 파란 줄노트하고 검은 줄노트를 같이 가져와야 한다. 상품이 두 개니까 파이썬에서도 주소를 두 번 호출해야 하나? 일단 브라우저에서 두 상품이 같이 나왔던 주소 하나만 넣고 돌려 보자.

## 상품 목록 페이지 호출하기

파이썬에서는 Requests라는 라이브러리를 사용했다. 처음 사용하는 경우 터미널에서 `python -m pip install requests`로 설치해 주면 된다.

예제 문구점을 내 PC에서 실행해 놓고 브라우저 주소창에 `http://127.0.0.1:8000/list.html`을 입력해서 노트 두 개가 나오는지 확인한다. 이 주소를 그대로 복사해서 아래 `url`에 넣었다.

```python
import requests

url = "http://127.0.0.1:8000/list.html"
response = requests.get(url, timeout=(3, 5))
print(response.status_code)
print(response.url)
response.raise_for_status()

html = response.content.decode("utf-8")
print(html)
print("NOTE-BLUE-01" in html)
```

실행하면 200이 찍히고 그 밑에 주소하고 HTML 소스가 쭉 나온다. 개발자 도구에서 봤던 파란 줄노트 상품번호 `NOTE-BLUE-01`을 한번 찾아보면 된다. 소스가 길어지면 매번 찾아보기도 번거로우니 맨 마지막 줄에서 해당 상품번호가 있는지 체크했다. 여기서는 `True`가 나온다.

참고로 `timeout`에 적은 3은 연결을 시도할 때 기다리는 시간이고 5는 연결해서 데이터를 읽을 때 다음 데이터가 들어올 때까지 기다리는 시간이다. 단위는 초다. 그럼 8초 지나면 무조건 끝나는 건가? 데이터를 조금씩 계속 보내 주면 8초가 넘어갈 수도 있다.

{% include tech-diagram.html diagram=page.diagram %}

## 상품이 하나도 안 나온다고 하면

위에 있는 소스에서 `list.html`을 `listt.html`로 바꾸고 다시 실행해 보자. 예제에 이런 파일은 없으니 404가 찍히고 `raise_for_status()`에서 에러가 난다.

근데 해당 줄을 주석 처리하고 돌려 보면 이번에도 HTML 소스가 나온다. 내용을 읽어 보면 파일을 찾을 수 없다는 안내다. 당연히 이 안에서 파란 줄노트를 찾아 봐야 나올 리가 없다.

주소를 잘못 적은 건데 이걸 가지고 마케터한테 조회되는 상품이 없다고 답변을 주면 얘기가 이상해진다. 이 경우엔 전달받은 URL하고 소스에 입력한 URL부터 대조해 보면 된다.

## 200인데도 상품번호가 없다면?

가령 쇼핑몰에서 행사가 끝난 기획전 주소로 접속하면 메인으로 이동하게끔 해 놨다고 하자. Requests로 GET 요청을 보내면 기본적으로 리다이렉트를 따라가기 때문에 메인 페이지의 응답 코드인 200이 찍힐 수 있다. 위에서 `response.url`까지 출력한 이유가 이거다.

주소도 맞고 상품번호도 있는데 한글만 깨진다면 이번엔 인코딩을 확인해 봐야 된다. 예제 파일은 UTF-8로 저장해 뒀기 때문에 받아온 내용을 UTF-8로 읽었다. 다른 쇼핑몰도 일괄적으로 이렇게 처리하면 한글이 깨질 수 있다.

일단 여기까지 해서 상품 두 개가 들어 있는 페이지 하나를 가져왔다. 파란 줄노트하고 검은 줄노트를 따로따로 요청한 건 없다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Requests로 응답 내용과 상태 코드 확인하기](https://requests.readthedocs.io/en/latest/user/quickstart/)

[Requests 연결 시간과 응답 대기 시간 설정](https://requests.readthedocs.io/en/latest/user/advanced/#timeouts)
