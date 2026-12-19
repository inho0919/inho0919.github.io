---
title: "Google Merchant Center 상품 피드"
description: "마케터한테 구글 피드 URL을 전달하고 나면 구글에서 해당 파일을 정상적으로 읽어 갔는지까지 확인해야 한다."
date: "2026-12-19 00:10:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Feeds
series_order: 6
diagram:
  src: /assets/images/feeds/feeds-06-google-merchant-center.svg
  alt: "구글에는 파일 주소를 등록한다. 각 상품 행에는 상세 페이지와 이미지 주소가 따로 들어간다."
  notes:
    - label: "파일 주소"
      text: "마케터한테 전달할 주소다. 그림에서는 도메인을 생략했다."
    - label: "상품별 주소"
      text: "link를 열면 상품 페이지가 뜨고 image_link를 열면 사진이 나와야 한다."
---

줄노트 광고를 하려는데 상품 상세 페이지 주소, 이미지 주소, 피드 주소까지 URL이 세 개나 필요하다. 이 중에 구글에 피드 등록할 때 쓰는 주소는 뭘까?

## 구글에 전달할 파일 만들기

광고주한테 받은 원본에 상품명이 `name`으로 들어가 있는데 구글에서 상품명으로 사용하는 필드명은 `title`이다. 이런 식으로 원본에서 필요한 값을 가져와 구글 양식에 맞춰서 파일을 하나 만든다.

Kapship의 파란 줄노트 한 건을 세로로 돌려서 보면 아래와 같다.

| 구글 필드명 | 피드에 넣을 값 |
| --- | --- |
| `id` | NOTE-BLUE-01 |
| `item_group_id` | 501 |
| `color` | 파란색 |
| `title` | 파란 줄노트 |
| `description` | 파란색 표지의 가로줄 노트 |
| `brand` | Kapship |
| `price` | 12000 KRW |
| `availability` | in_stock |
| `link` | `https://shop.example.com/products/NOTE-BLUE-01` |
| `image_link` | `https://shop.example.com/images/NOTE-BLUE-01.jpg` |

TSV 파일 첫 줄에 필드명을 탭으로 구분해서 적고 두 번째 줄에 파란 줄노트, 세 번째 줄에 검은 줄노트 데이터를 넣으면 된다. 표에는 일부 항목만 적었다. 상품에 따라 GTIN 등 추가로 전달해야 하는 값이 있다.

{% include tech-diagram.html diagram=page.diagram %}

## 마케터한테 어떤 주소를 전달하나

파일명을 `google.tsv`로 해서 `https://shop.example.com/feeds/google.tsv`에 올려 뒀다고 하자. 이 주소를 전달한다. 위에 있는 `link`랑 `image_link`는 이 파일을 열어 보면 상품별로 들어가 있다.

마케터가 Google Merchant Center에서 제품 소스를 추가할 때 파일 링크에 해당 주소를 입력하고 수집 주기를 세팅하면 구글에서 파일을 가져간다. 이때 상품 등록의 기준이 되는 게 기본 데이터 소스다.

## 파일은 읽어 갔는데 상품이 안 보인다고 하면

일단 마케터한테 안 보이는 상품 ID를 받아서 구글이 마지막으로 가져간 파일에 있는지 확인한다. 지금 URL을 열어 보면 파란 줄노트가 있는데 구글이 가져간 시점에는 없었을 수도 있다.

파일에 두 상품이 다 들어 있다면 데이터 소스 처리 보고서에서 몇 건을 읽었고 어떤 오류가 났는지 확인한다. 여기까지 정상이어도 개별 상품이 비승인되는 경우가 있다. 이때는 제품 메뉴의 ‘확인 필요’에서 해당 상품 ID로 사유를 확인하면 된다.

가령 이미지 관련 오류라고 하면 `image_link`에 들어간 주소를 따로 열어 본다. 쇼핑몰 상세 페이지에는 노트 사진이 잘 나오는데 피드에는 교체하기 전의 이미지 주소가 들어가 있는 경우가 있다. 내 브라우저에서 정상적으로 열려도 구글 쪽에서 접근이 가능한지는 별도로 확인해야 한다.

## 참고 문서

[Google Merchant Center 제품 데이터 사양](https://support.google.com/merchants/answer/7052112?hl=ko)

[파일에 있는 상품을 판매자 센터에 등록하는 방법](https://support.google.com/merchants/answer/12158380?hl=ko-KR)

[데이터 소스 처리 결과 확인 방법](https://support.google.com/merchants/answer/13760862?hl=ko-KR)
