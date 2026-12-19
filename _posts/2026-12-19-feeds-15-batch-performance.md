---
title: "상품 수가 증가하면서 발생한 배치 성능 문제와 개선 과정"
description: "상품군 하나를 추가했더니 매체에서 피드를 가져갈 시간까지도 가공이 안 끝났다."
date: "2026-12-19 00:01:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Feeds
series_order: 15
diagram:
  src: /assets/images/feeds/feeds-15-batch-performance.svg
  alt: "상품 1만 건을 처리하면 조회 1만 회, 3만 건을 처리하면 3만 회가 되는 가상의 예시다."
  notes:
    - label: "조회 횟수"
      text: "상품마다 쿼리를 한 번씩 실행하는 구조라 인덱스를 추가해도 실행 횟수는 같다."
    - label: "한 번에 읽는 행 수"
      text: "상품 ID로 조회할 때 DB가 어느 인덱스를 사용하는지 실행 계획을 확인한다."
---

원래는 원본 파일 두 개를 가지고 가공하다가 파일을 하나 더 받게 됐다. 기존에 없던 상품은 추가하고 중복되는 상품은 어느 쪽 걸 사용할지까지 정해서 작업했다. 근데 막상 돌려 보니 시간이 너무 오래 걸려서 결국 작업을 중단했다.

## 상품 하나 처리할 때 쿼리를 몇 번 날리나

파일을 내려받는 건 끝났고 한 줄씩 읽어다가 DB에 반영하는 부분에서 시간이 오래 걸렸다.

원본에서 상품 하나를 읽으면 일단 DB에 해당 상품이 있는지 조회했다. 있으면 상품 정보를 업데이트하고 없으면 새로 등록했다. 여기서 등록하고 수정하는 쿼리를 빼더라도 상품 하나당 조회 쿼리가 한 번씩 나간다.

예를 들어 원본에 상품이 만 개 있으면 만 번이다. 여기에 상품이 이만 개 더 들어오면 삼만 번 조회한다. 이건 단순히 횟수만 가지고 계산한 거고 조회할 테이블에 쌓여 있는 데이터도 계속 늘어나고 있었다.

{% include tech-diagram.html diagram=page.diagram %}

## 테이블에 인덱스가 있는데?

테이블에 기본 키는 있었다. 근데 원본 파일에는 우리 쪽 DB에서 발급한 일련번호가 들어 있을 리가 없다. 기존 상품을 조회할 때 사용하는 값은 광고주 쪽에서 전달해 준 상품 ID였다.

아래는 이 부분만 따로 확인할 수 있게 컬럼을 줄여서 만든 MySQL 예제다. 별도 테스트 환경에서 임시 테이블을 만들고 같은 연결에서 순서대로 실행하면 된다.

```sql
CREATE TEMPORARY TABLE demo_product (
    seq BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(64) NOT NULL,
    price INT NOT NULL
) ENGINE=InnoDB;

INSERT INTO demo_product (sku, price) VALUES
    ('NOTE-BLUE-01', 12000),
    ('NOTE-BLACK-01', 12000),
    ('PEN-01', 1500);

EXPLAIN SELECT seq, price
FROM demo_product
WHERE sku = 'NOTE-BLUE-01';

CREATE INDEX idx_demo_sku ON demo_product (sku);

EXPLAIN SELECT seq, price
FROM demo_product
WHERE sku = 'NOTE-BLUE-01';
```

첫 번째 조회 조건에 들어간 컬럼은 `sku`다. `seq`에 기본 키가 잡혀 있어도 지금 찾으려는 값은 `NOTE-BLUE-01`이니 `seq`만 가지고는 어느 행인지 알 수가 없다.

실행 계획에서 `possible_keys`는 사용을 검토할 수 있는 인덱스고 `key`는 실제로 선택한 인덱스다. `rows`는 읽을 것으로 예상한 행 수다. 위 예제는 상품이 세 개밖에 없어서 인덱스를 추가해도 MySQL이 그냥 전체를 읽는 쪽을 선택할 수 있다.

## 실제로 수정했던 부분

당시 실행 계획을 확인해 보니 상품 ID로 조회하는 컬럼에 인덱스가 없었다. 마케터하고 수동으로 작업을 실행하지 않을 시간을 맞춰 놓고 해당 컬럼에 일반 인덱스를 추가했다.

이때 소스도 같이 정리했다. 원본에서 값을 가져와서 가공까지 다 해 놓고 정작 최종 파일에는 쓰지 않는 항목들이 있었다. 해당 로직을 빼고 오랫동안 갱신되지 않은 상품도 정리했다.

참고로 마케터가 별도로 등록해 놓은 상품은 원본에 안 들어온다. 이걸 마지막으로 갱신된 일자만 가지고 일괄 정리하면 수동 등록한 상품도 같이 빠지기 때문에 해당 상품은 제외했다.

## 그래서 얼마나 빨라졌나

수정하고 나서 추가한 상품군까지 포함해서 매체에서 가져가기 전에 파일 생성이 끝났다. 이후에도 며칠간 완료 메일에 찍힌 종료 시각을 확인했다.

인덱스 추가하고 소스 수정하고 데이터 정리까지 같이 진행해서 각각 몇 분씩 줄었는지는 따로 측정해 놓지 않았다. 지금 다시 작업한다면 원본 다운로드가 끝난 시각, DB 반영이 끝난 시각, 파일 생성하고 전송까지 끝난 시각을 나눠서 남겨 놓을 것 같다.

완료 메일이 안 왔을 때 확인하고 싶은 건 작업이 끝났는지보다 지금 몇 번째 파일의 어느 상품까지 처리했는지다.

## 참고 문서

[MySQL에서 인덱스를 사용하는 방식](https://dev.mysql.com/doc/refman/8.4/en/mysql-indexes.html)

[EXPLAIN 결과에서 확인할 항목](https://dev.mysql.com/doc/refman/8.4/en/explain-output.html)
