# 남초회 도서관리 시스템 기술 명세서 (Technical Specification)

이 문서는 방송대 농학과 스터디 '남초회' 도서관리 웹사이트를 실제로 개발하고 도메인을 연결하여 배포하기 위한 구체적인 시스템 기술 설계 문서입니다.

---

## 1. 확정 기술 스택 (Tech Stack)

| 구분 | 기술 스택 | 세부 스펙 | 선택 이유 |
| :--- | :--- | :--- | :--- |
| **Frontend & Backend** | **Next.js (App Router)** | React 18, Node.js 18+ | 개발 생산성 극대화 및 프론트/백엔드 단일 레포지토리 관리 |
| **Database** | **SQLite** | Local file-based DB | 소규모 스터디에 특화된 초경량 데이터베이스 (무료 운영 가능) |
| **ORM / Query** | **Prisma** | Prisma Client, Prisma Migrate | DB 스키마 정의 및 SQLite 마이그레이션 도구로의 생산성 우수 |
| **CSS Styling** | **TailwindCSS** | Utility-first CSS framework | 반응형 모바일 화면 구성 및 인터랙티브 UI(Tooltip, Modal) 가속화 |
| **Hosting & Cloud** | **Railway** | Continuous Deployment (Github) | SQLite 데이터 보존을 위한 **영구 볼륨(Volume) 지원** 및 **도메인 SSL 자동 연동** |

---

## 2. 시스템 아키텍처 및 배포 흐름

### 2.1. 데이터 영구 보존(Persistence) 설계
서버리스 서비스(Vercel 등)는 배포 및 재부팅 시 로컬 파일(SQLite DB)을 날려버리는 특성(Ephemeral filesystem)이 있습니다. 이를 극복하기 위해 **Railway의 Persistent Volume**을 바인딩합니다.

```mermaid
graph LR
    subgraph Railway Cloud Container
        A[Next.js App Server] <-->|Read / Write| B[(SQLite DB File: dev.db)]
        B <-->|Mounting| C[Persistent Volume Storage]
    end
    D[Github Repository] -->|Push Code| A
    E[User Browser] <-->|HTTPS / Domain| A
```

### 2.2. 도메인 및 SSL 설정 흐름
1.  **도서관 고유 도서 도메인 구입** (예: `namcho-library.com` 등 가비아/후이즈 구매)
2.  **Railway DNS CNAME 설정**:
    *   Railway 프로젝트 도메인 설정 창에 구매한 커스텀 도메인 주소 등록.
    *   도메인 대행업체 DNS 설정에서 `CNAME` 레코드를 Railway에서 발급한 타겟 주소(`xxx.railway.app`)로 매핑.
3.  **SSL 인증서 발급**: Railway가 Let's Encrypt를 통해 **HTTPS(SSL) 보안 연결을 자동으로 무료 설정 및 주기적 자동 갱신** 수행.

### 2.3. 배포 환경 분리 전략 (Staging vs Production)
실제 운영 전에 충분한 테스트를 거치고 데이터 오염을 방지하기 위해 배포 단계를 2단계로 분리하여 진행합니다.

| 구분 | 1단계: 테스트 환경 (Staging) | 2단계: 실운영 환경 (Production) |
| :--- | :--- | :--- |
| **목적** | 개발 기능 검증, 스터디 관리자 사용법 교육 | 실제 도서 대여 및 예약 대장 상시 가동 |
| **도메인 주소** | `https://namcho-library-test.railway.app` <br> (Railway 제공 무료 도메인) | `https://namcho-library.com` <br> (구매 예정인 커스텀 도메인 매핑) |
| **데이터베이스** | SQLite 테스트 파일 (`test.db`) | SQLite 영구 보관 파일 (`prod.db`) |
| **인프라 비용** | **0원** | 도메인 연간 약 1.5만원 + Railway 컨테이너 소액 요금 |

---

## 3. 데이터베이스 스키마 정의 (Prisma Schema)

프로젝트 루트의 `prisma/schema.prisma` 파일 정의 예시입니다.

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:/data/dev.db" // Railway 영구 볼륨 경로 마운트 (/data)
}

generator client {
  provider = "prisma-client-js"
}

// 1. 도서 정보 테이블
model Book {
  id           Int           @id @default(autoincrement())
  title        String
  grade        String        // 1, 2, 3, 4학년
  semester     String        // 1, 2학기
  imageUrl     String
  status       String        // "AVAILABLE", "RENTED", "HOLDING"
  borrower     String?       // 현재 대출자 또는 대기 대상자 이름
  rentDate     String?       // 대출 시작일 (YYYY-MM-DD)
  dueDate      String?       // 반납 예정일 (YYYY-MM-DD)
  holdUntil    String?       // 3일 대기 기한 만료일 (YYYY-MM-DD)
  reservations Reservation[]
  rentals      RentalLog[]
  createdAt    DateTime      @default(now())
}

// 2. 예약 대기열 테이블
model Reservation {
  id          Int      @id @default(autoincrement())
  bookId      Int
  book        Book     @relation(fields: [bookId], references: [id], onDelete: Cascade)
  userName    String   // 예약자 성명
  queueOrder  Int      // 예약 대기 순번 (1, 2, 3...)
  createdAt   DateTime @default(now())
}

// 3. 누적 대여 기록 이력 테이블
model RentalLog {
  id         Int      @id @default(autoincrement())
  bookId     Int
  book       Book     @relation(fields: [bookId], references: [id], onDelete: Cascade)
  userName   String   // 대출자 성명
  rentedAt   String   // 대출일 (YYYY-MM-DD)
  returnedAt String   // 반납완료일 (미반납 시 "-")
  createdAt  DateTime @default(now())
}

// 4. 시스템 설정 테이블 (시험기간 및 관리자 비밀번호 등)
model SystemSetting {
  key   String @id
  value String
}
```

---

## 4. 핵심 비즈니스 로직 API 설계

### 4.1. [POST] `/api/rent` (대출 신청)
*   **파라미터**: `bookId`, `borrowerName`
*   **검증 단계**:
    1.  현재 전역 시스템 모드가 **시험기간**인지 확인 ➔ 시험기간이면 대출 거부 및 에러 반환.
    2.  도서 상태가 `AVAILABLE`인지 혹은 `HOLDING` 상태이고 `borrowerName`이 대기 1순위 예약자와 일치하는지 확인 ➔ 불일치 시 대출 거부.
3.  **반납일 연산**:
    *   기본 반납 기한: 오늘 + 30일
    *   시스템 설정의 시험 시작일(`exam_start`) 조회 후, `오늘 + 30일 >= 시험시작일` 인 경우 반납 예정일을 **시험시작일 - 1일**로 제한 조정.
4.  **트랜잭션 실행**:
    *   도서 상태 ➔ `RENTED` 변경, 대출자/대출일/반납예정일 기록.
    *   `RentalLog` 레코드 삽입.

### 4.2. [POST] `/api/return` (도서 반납 - 관리자 전용)
*   **파라미터**: `bookId` (인증: Session Token 검증)
*   **반납 완료 및 대기기간(3일) 연산**:
    1.  도서 `RentalLog` 중 현재 활성화된(returnedAt == "-") 로그의 `returnedAt`을 오늘 날짜로 기록.
    2.  `Reservation` 테이블에서 `bookId`에 해당하는 예약 중 `queueOrder`가 가장 높은(1순위) 데이터를 탐색.
    3.  **대기자가 있는 경우**:
        *   도서 상태 ➔ `HOLDING`
        *   도서 `borrower` ➔ 1순위 예약자의 이름 지정.
        *   도서 `holdUntil` ➔ 오늘 + 2일 (대출 신청 기회 3일간 보호).
        *   기존 예약 데이터에서 1순위 데이터 삭제 및 나머지 대기자들의 `queueOrder`를 1씩 앞으로 당김.
    4.  **대기자가 없는 경우**:
        *   도서 상태 ➔ `AVAILABLE`, 대출자/기한 필드 비움.

### 4.3. [POST] `/api/admin/expire-grace` (대기 강제 만료 - 관리자 전용)
*   **파라미터**: `bookId`
*   **대기 승계 로직**:
    1.  대기 예약자가 또 존재하는지 조회.
    2.  **다음 대기자가 있을 때**:
        *   상태 `HOLDING` 유지, `borrower`를 2순위 예약자 이름으로 변경, `holdUntil`을 오늘 + 2일로 재설정.
        *   해당 예약 내역을 예약 테이블에서 지우고 후순위 대기열 재정렬.
    3.  **대기자가 없을 때**:
        *   상태 `AVAILABLE`로 전환, `borrower` 및 `holdUntil` 클리어.

### 4.4. [POST/PUT/DELETE] `/api/admin/books` (도서 등록/수정/삭제 - 관리자 전용)
*   **[POST]**: 신규 도서 등록 (`title`, `grade`, `semester`, `imageUrl` ➔ `status: "AVAILABLE"` 생성)
*   **[PUT]**: 기존 도서 정보 수정 (`id`, `title`, `grade`, `semester`, `imageUrl` 업데이트)
*   **[DELETE]**: 도서 삭제 (`id` ➔ 단, `status === "RENTED"` 또는 `"HOLDING"` 시 삭제 금지 400 에러 반환)

---

## 5. 관리자 인증 설계
*   비밀번호는 `SystemSetting` 테이블에 단방향 해시(예: `bcrypt`)로 안전하게 저장 및 검증.
*   로그인 성공 시 `httpOnly` 쿠키 또는 암호화된 JWT 토큰을 발급하여 브라우저에 임시 세션 유지.
*   관리자 API인 `/api/admin/*` 진입 시 해당 토큰을 미들웨어(`middleware.ts`)에서 검증하여 불법 요청 원천 차단.

---

## 6. 개발 및 인프라 구축 마일스톤

```mermaid
gantt
    title 남초회 도서관리 시스템 개발 일정
    dateFormat  YYYY-MM-DD
    section 설계 및 DB
    DB 스키마 마이그레이션      :active, 2026-07-21, 2d
    section API 개발
    대출/반납 핵심 API 구현     : 2026-07-23, 3d
    대기만료 및 시험일정 로직 구현 : 2026-07-26, 2d
    section 프론트엔드
    Next.js UI 컴포넌트 개발     : 2026-07-28, 4d
    사용자/관리자 뷰 퍼블리싱     : 2026-08-01, 3d
    section 테스트 및 배포
    로컬 통합 시뮬레이션 테스트  : 2026-08-04, 2d
    Railway 배포 & 도메인 연결 : 2026-08-06, 2d
```
