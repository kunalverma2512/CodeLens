# Changelog

## [1.4.2](https://github.com/kunalverma2512/CodeLens/compare/v1.4.1...v1.4.2) (2027-01-02)


### Bug Fixes

* **auth:** sanitize Brevo delivery errors and return actionable 503 instead of raw 500 ([e99e483](https://github.com/kunalverma2512/CodeLens/commit/e99e483b5ecb06f9063ac4ffb2a37d79f8e04aa2))
* **auth:** sanitize Brevo email failures and return actionable 503 errors ([ca1b028](https://github.com/kunalverma2512/CodeLens/commit/ca1b0287d3e8cc8acfb30cdc6ffc8fb38fd4d1c8))
* **security:** avoid logging derived API key presence flag in emailService ([9d29195](https://github.com/kunalverma2512/CodeLens/commit/9d29195f1a7639cfe6b1da0a11ab86db778eb01f))

## [1.4.1](https://github.com/kunalverma2512/CodeLens/compare/v1.4.0...v1.4.1) (2026-12-29)


### Bug Fixes

* **github:** clarify public-only GitHub PR scope in AI briefings and UI ([a2c179e](https://github.com/kunalverma2512/CodeLens/commit/a2c179e72744049823d6dae0f1103f44a8985a8d))

## [1.4.0](https://github.com/kunalverma2512/CodeLens/compare/v1.3.0...v1.4.0) (2026-12-28)


### Features

* **server:** add fail-open Redis, API hygiene, pagination, and Gemini quota guards ([a030542](https://github.com/kunalverma2512/CodeLens/commit/a0305429a323f73931a8ace7e91af7967c7a9f3d))
* **server:** add fail-open Redis, API hygiene, pagination, and Gemini quota guards ([b2d3c8d](https://github.com/kunalverma2512/CodeLens/commit/b2d3c8da62fc6f1ff6db860ff4576f4e4322265d))


### Bug Fixes

* **contests:** sanitize contestId with integer check and $eq for CodeQL ([890b0e2](https://github.com/kunalverma2512/CodeLens/commit/890b0e242fc4288e920229dd4761308a4de68265))

## [1.3.0](https://github.com/kunalverma2512/CodeLens/compare/v1.2.1...v1.3.0) (2026-12-27)


### Features

* **server:** add contest reminder emails, incremental CF sync, goals CRUD, and pin support ([47a82c3](https://github.com/kunalverma2512/CodeLens/commit/47a82c3c66ea70c7836fc2ef25f5d402e65b4891))
* **server:** add contest reminder emails, incremental CF sync, goals CRUD, and pin support ([0522060](https://github.com/kunalverma2512/CodeLens/commit/0522060ff1828fce39cf39378c3563c914782fcc))

## [1.2.1](https://github.com/kunalverma2512/CodeLens/compare/v1.2.0...v1.2.1) (2026-12-27)


### Bug Fixes

* **server:** add multi-device sessions, structured logging, readiness, and hardening ([fff787c](https://github.com/kunalverma2512/CodeLens/commit/fff787c931af827fc23a881809546e0935c331df))
* **server:** add multi-device sessions, structured logging, readiness, and hardening ([c521207](https://github.com/kunalverma2512/CodeLens/commit/c5212070b0bd02040b662fac61c26948c61a0f98))

## [1.2.0](https://github.com/kunalverma2512/CodeLens/compare/v1.1.0...v1.2.0) (2026-12-27)


### Features

* **ai:** overhaul Command Center telemetry briefing and add humanizer skill ([7c1d221](https://github.com/kunalverma2512/CodeLens/commit/7c1d2215a1be36fb621d0aca881482d0911594ea))
* **ai:** overhaul Command Center telemetry briefing and add humanizer skill ([5b011a1](https://github.com/kunalverma2512/CodeLens/commit/5b011a148334a56f7deaedebcf90e019539ef427))


### Bug Fixes

* **security:** make csrfProtection cookie check traceable for CodeQL ([1fba2f4](https://github.com/kunalverma2512/CodeLens/commit/1fba2f49d56bff4afe54d4ec647f02b9848deb97))

## [1.1.0](https://github.com/kunalverma2512/CodeLens/compare/v1.0.0...v1.1.0) (2026-12-27)


### Features

* **ui:** redesign frontend with 0px Swiss architecture, living surface plates, and unified brand system ([c6dcd72](https://github.com/kunalverma2512/CodeLens/commit/c6dcd72fa146526f2825cef7a4d42f53832a816c))
* **ui:** redesign frontend with 0px Swiss architecture, living surface plates, and unified brand system ([50aa342](https://github.com/kunalverma2512/CodeLens/commit/50aa342d705e213654b7c5d975f535aaa88e84f1))

## 1.0.0 (2026-12-21)


### Features

* add About CodeLens page with carousel and platform overview ([45268d8](https://github.com/kunalverma2512/CodeLens/commit/45268d8589591e166dc2fe2a6f1bd8008d8c8b42))
* add About CodeLens page with carousel and platform overview ([80601d5](https://github.com/kunalverma2512/CodeLens/commit/80601d502415ab50ebadfc333de542d434e0ac61))
* add accordion functionality to FAQ section ([a08679f](https://github.com/kunalverma2512/CodeLens/commit/a08679f4e057fc547a85b9b9d55bae37543e119c))
* Add Codeforces Integration Information Page with 10 sections ([8abd027](https://github.com/kunalverma2512/CodeLens/commit/8abd0279992fc4a7a73b50978b97267254da9951))
* Add Codeforces Integration Information Page with 10 sections ([2f74c3f](https://github.com/kunalverma2512/CodeLens/commit/2f74c3fc4e0482289cc75b9169eb7b3e5e3dfbf3))
* add CSRF protection for cookie-auth mutations ([7fe9d1c](https://github.com/kunalverma2512/CodeLens/commit/7fe9d1cd21cfda30d035343d31b20c2cf51ff050))
* add custom 404 NotFoundPage with brutalist B&W design ([15e5db8](https://github.com/kunalverma2512/CodeLens/commit/15e5db8504a378f6fec03103527735d62c68cd0f))
* Add custom 404 NotFoundPage with dramatic brutalist design ([efed8ff](https://github.com/kunalverma2512/CodeLens/commit/efed8fffc5689af853960177a8b5e47157ff5c54))
* add dedicated FAQ page ([c93db21](https://github.com/kunalverma2512/CodeLens/commit/c93db2179d71d74a075b896a948483e5e045662a))
* add dedicated FAQ page ([cb866f4](https://github.com/kunalverma2512/CodeLens/commit/cb866f449dc3f7a1767e99d06ac835d8a82b657a))
* add github auth frontend pages and ui flows ([9f25b50](https://github.com/kunalverma2512/CodeLens/commit/9f25b501d058bd34f8a3ce1f201400d15e77b736))
* add GitHub Integration Information Page with 9 sections ([dfb9d31](https://github.com/kunalverma2512/CodeLens/commit/dfb9d31de977ba8879a218dd1bf366a1de87ea24))
* add GitHub Integration Information Page with 9 sections ([c28bfc1](https://github.com/kunalverma2512/CodeLens/commit/c28bfc1bad197444de31da2849faf399aa7cda09))
* add password strength indicator to signup form ([65815ee](https://github.com/kunalverma2512/CodeLens/commit/65815ee330c65c7464688259672ae0f89dd23203))
* add realtime password validation feedback in signup flow ([65e25f2](https://github.com/kunalverma2512/CodeLens/commit/65e25f2233678f3b8827af23022c4b4bf34fdb5e))
* add reusable Coming Soon modal for footer links ([d5760cb](https://github.com/kunalverma2512/CodeLens/commit/d5760cb16b992bf351cb1d5ff3c97bf1378b4b79))
* add reusable Coming Soon modal for footer links ([b11a228](https://github.com/kunalverma2512/CodeLens/commit/b11a228ef371588a08b98393dd0037e653bbb900)), closes [#231](https://github.com/kunalverma2512/CodeLens/issues/231)
* add scroll-to-top button on explore page ([616713b](https://github.com/kunalverma2512/CodeLens/commit/616713b4a7b02693cd68718f4a9766ba510c43f0))
* add scroll-to-top button on explore page ([ee91397](https://github.com/kunalverma2512/CodeLens/commit/ee913973348cec272fd0fc0f145916a554b1af5a))
* add standardized pull request template ([17a486d](https://github.com/kunalverma2512/CodeLens/commit/17a486da8b363cc02bb48522bb06c1274caed244))
* add standardized pull request template ([464adb5](https://github.com/kunalverma2512/CodeLens/commit/464adb5e0022eb73b2d92b627503e6983c10458d))
* add toggle password visibility with eye icon in login and signup pages ([b1e997e](https://github.com/kunalverma2512/CodeLens/commit/b1e997e1f1e5a8542d886117f5bada2de031ce12))
* add toggle password visibility with eye icon in signin and signup pages ([c951f7e](https://github.com/kunalverma2512/CodeLens/commit/c951f7e6d68fbe15e7d70f2376d03ae6b2541bdd))
* added a contact page ([bb5696c](https://github.com/kunalverma2512/CodeLens/commit/bb5696c9eeb6b31a2798f5f0136c533143c33809))
* **apex:** implement end-to-end APEX AI chat system ([e6771ba](https://github.com/kunalverma2512/CodeLens/commit/e6771ba88cc892d1b060295f6cfdef36ad620bff))
* **apex:** implement end-to-end APEX AI chat system ([7b0e421](https://github.com/kunalverma2512/CodeLens/commit/7b0e42195c7cfe5a1d39c101a6af97cdf087d2e9))
* **apex:** overhaul UI by splitting landing page and workspace ([e5ee711](https://github.com/kunalverma2512/CodeLens/commit/e5ee711b607ac8824c08cb046c16677d69ec9bb3))
* **apex:** overhaul UI by splitting landing page and workspace ([28ff950](https://github.com/kunalverma2512/CodeLens/commit/28ff950cd41b4ba14fa32211d33e77ea4ab21d43))
* **auth:** implement production-readiness security improvements ([396267b](https://github.com/kunalverma2512/CodeLens/commit/396267b45e4a359cfe336e6f222b62d1e1394fa3))
* **auth:** integrate GitHub OAuth flow with signup/login enhancements ([c9c743f](https://github.com/kunalverma2512/CodeLens/commit/c9c743fc966061e6d43e78a93cc03e0e4ddb2a5b))
* changes suggested by CodeRabbit ([a2f953a](https://github.com/kunalverma2512/CodeLens/commit/a2f953a87f3d60459935034f13fc23ea7e482beb))
* design and develop premium bug reports experience page ([aa170bd](https://github.com/kunalverma2512/CodeLens/commit/aa170bd71e2767558ba6887573cb2ab76b0637b4))
* **email:** migrate from Gmail/Nodemailer SMTP to Brevo Transactiona… ([416e213](https://github.com/kunalverma2512/CodeLens/commit/416e2136d1123ec21261eb7c8c98373dd853d21e))
* **email:** migrate from Gmail/Nodemailer SMTP to Brevo Transactional API ([c4cdbb5](https://github.com/kunalverma2512/CodeLens/commit/c4cdbb595aa7a5e54a95b531f67596aa857a191d))
* **github:** implement DB caching, manual sync, and rate limiting ([77c0ec3](https://github.com/kunalverma2512/CodeLens/commit/77c0ec38a87956633cfa50a7f0af481010d46982))
* **github:** implement DB caching, manual sync, and rate limiting ([56772c8](https://github.com/kunalverma2512/CodeLens/commit/56772c8478e13ed50ee59624a9f223fa1098ad7d))
* harden contest sync lease with safe release, overlap guard, tests & docs ([834da02](https://github.com/kunalverma2512/CodeLens/commit/834da024e1e6093b47db24d6ece6c789d2dc3661))
* harden contest sync lease with safe release, overlap guard, tests & docs ([1573ec2](https://github.com/kunalverma2512/CodeLens/commit/1573ec26dda0c71fa276e6205d2d55066989961f)), closes [#277](https://github.com/kunalverma2512/CodeLens/issues/277)
* implement backend github oauth auth and account linking flow ([4687eb1](https://github.com/kunalverma2512/CodeLens/commit/4687eb1d5d8f523c41fcb215806a00a5265cc816))
* implement full authentication system with OTP, protected routes, and UI enhancements ([be68cbd](https://github.com/kunalverma2512/CodeLens/commit/be68cbd00a53238ea961d0b30d70d7ee735ffbac))
* integrate CodeLens branding across navbar, footer, auth pages, … ([97cbc0a](https://github.com/kunalverma2512/CodeLens/commit/97cbc0a95f8e413e423b8ac793d43595cb53e57c))
* integrate CodeLens branding across navbar, footer, auth pages, 404, and loaders ([97e6729](https://github.com/kunalverma2512/CodeLens/commit/97e67295a578395c1355160d3cda225bc15815c5)), closes [#166](https://github.com/kunalverma2512/CodeLens/issues/166)
* **landing:** comprehensive brutalist overhaul of the Landing Page ([e944e67](https://github.com/kunalverma2512/CodeLens/commit/e944e67631bccf5a3b45f7c0f5adf740dffa4630))
* **landing:** comprehensive brutalist overhaul of the Landing Page ([953b69d](https://github.com/kunalverma2512/CodeLens/commit/953b69d130120dc54035a5686821a8fb5ea5b8d3))
* modular FAQ system with 12 sections and data layer refactor ([350d8dd](https://github.com/kunalverma2512/CodeLens/commit/350d8dd6e129f7d58b736637a55cc43ac2ba8acc))
* modular FAQ system with 12 sections and data layer refactor ([9a9fa4e](https://github.com/kunalverma2512/CodeLens/commit/9a9fa4e63165cacf223de1f25dc69e29e08ac89c))
* Premium Bug Reports Experience Page ([23072f1](https://github.com/kunalverma2512/CodeLens/commit/23072f171031ce90f3f4af3266586659f4d60189))
* redesign 404 page with clean modern split-panel layout ([a525fdf](https://github.com/kunalverma2512/CodeLens/commit/a525fdf97326a303edcdc7c7964e6a34e15cd9f3))
* redesign command center architecture and dashboard experience ([0476f32](https://github.com/kunalverma2512/CodeLens/commit/0476f32fe7e42c0e976c242657cdf52e21ee4c9d))
* redesign NotFoundPage with modern brutalist responsive layout ([6a381a5](https://github.com/kunalverma2512/CodeLens/commit/6a381a5eb4d0ecff21e97c51cf845d4cc1d03820))
* redesign NotFoundPage with modern brutalist responsive layout ([a8b2129](https://github.com/kunalverma2512/CodeLens/commit/a8b21293c32b6cdda2f9aa131ff0e0f3c50d85ac))
* revamp 404 page with glitch animation, dual tickers, and brutal card layout ([7b17739](https://github.com/kunalverma2512/CodeLens/commit/7b1773979916ba4c3e8966ccca3695ee441a22d1))
* upcoming contests tracker for Codeforces with in-app reminders ([3d0bda7](https://github.com/kunalverma2512/CodeLens/commit/3d0bda799443c4871d48e61bdf125b520295c1fe))
* upcoming contests tracker for Codeforces with in-app reminders ([#253](https://github.com/kunalverma2512/CodeLens/issues/253)) ([214556d](https://github.com/kunalverma2512/CodeLens/commit/214556d8e3779f7eb940e04f4ec714dd20085065))


### Bug Fixes

* add focus trap, aria-describedby, and comingSoon flag for accessibility and codebase compatibility ([ae4fb3f](https://github.com/kunalverma2512/CodeLens/commit/ae4fb3f8c50403e95f0be1b201da1d48f6cd5693))
* add inline email validation feedback in signup flow ([89f2178](https://github.com/kunalverma2512/CodeLens/commit/89f2178bd4b51cefeadec530fd23bc4270396b27))
* add inline email validation feedback in signup flow ([731df6a](https://github.com/kunalverma2512/CodeLens/commit/731df6aa012838ab7b0174971dce48e15d4d0042))
* add lease renewal to prevent cross-instance overlap on long syncs, cover all scheduler outcomes, fix expiry-predicate test ([6ed425b](https://github.com/kunalverma2512/CodeLens/commit/6ed425b9e6655a89da67b8d4f60b3dcebd65697c))
* add MongoDB-based distributed lock to contest sync cron job ([4519230](https://github.com/kunalverma2512/CodeLens/commit/4519230df403365f50c58f2b4ea32436bf2f675a))
* add MongoDB-based distributed lock to contest sync cron job ([1a4062e](https://github.com/kunalverma2512/CodeLens/commit/1a4062e5af5ae143eba4d87c556764187a05b57b)), closes [#276](https://github.com/kunalverma2512/CodeLens/issues/276)
* add regex-based email validation and inline error handling to SubscribeNewsletter form ([f0b3247](https://github.com/kunalverma2512/CodeLens/commit/f0b32470e1361bbc4f7cf057429871aab34aaea1))
* add stat source attribution, soften absolute privacy/workflow claims per CodeRabbit review ([5865ecb](https://github.com/kunalverma2512/CodeLens/commit/5865ecb194b23a7eaab75a0ef9525494bbb25d64))
* added the svh fallback ([96c83a1](https://github.com/kunalverma2512/CodeLens/commit/96c83a14cbfcb1d14002fded82c61fbddf7bcb2e))
* address CodeRabbit review — logout race, bell count guard, vitest setup, weak reconciliation tests ([27051e1](https://github.com/kunalverma2512/CodeLens/commit/27051e14f1340ae131a86fde979a46861398ba5c))
* address CodeRabbit review — reject non-numeric contestId types, guard destructive index migration, fix docs ([b51838a](https://github.com/kunalverma2512/CodeLens/commit/b51838a000c65d42b8a21f97e3666512f8c87ddd))
* address CodeRabbit review comments ([a2cc6e4](https://github.com/kunalverma2512/CodeLens/commit/a2cc6e4987eb64c0f3bcd430fab189304e0f1031))
* address CodeRabbit review comments on contest tracker PR ([e66bdf5](https://github.com/kunalverma2512/CodeLens/commit/e66bdf59489408f0604d0d6216fb106df5f9c4ee))
* address CodeRabbit review feedback on Coming Soon modal ([301cfad](https://github.com/kunalverma2512/CodeLens/commit/301cfad501674ace2516419fb71fa9693fe39a3a))
* address FAQ page review feedback ([8034de9](https://github.com/kunalverma2512/CodeLens/commit/8034de9a07ffb1c893088c018eb777c7d12ba55e))
* address review feedback for silent refresh revocation ([4ecdad5](https://github.com/kunalverma2512/CodeLens/commit/4ecdad5362ec72a31b71da6ee10dda40b78e8049))
* address review feedback for silent refresh revocation ([ee1fdb1](https://github.com/kunalverma2512/CodeLens/commit/ee1fdb1ade9ce4da25ee657e17a4ef4de3839c44))
* address review feedback on logo placement ([386b16c](https://github.com/kunalverma2512/CodeLens/commit/386b16cecb89fc15983bedcbcbdc827235b91c45))
* **ai:** upgrade APEX context telemetry, streaming reliability, and A… ([1b9a244](https://github.com/kunalverma2512/CodeLens/commit/1b9a244db8d37babfcc7c89f8bf7730d6e931f2d))
* **ai:** upgrade APEX context telemetry, streaming reliability, and AI security ([18a4d01](https://github.com/kunalverma2512/CodeLens/commit/18a4d0104049f52a8daaaa28bdf70b2b76278eea))
* allow csrf token in cors headers ([620d229](https://github.com/kunalverma2512/CodeLens/commit/620d2290b6401e01c0362b5158e636bdb8e8eb7f))
* allow csrf token in cors headers ([1f64bc5](https://github.com/kunalverma2512/CodeLens/commit/1f64bc59d5df3141bea39194740ebc445714e640))
* **auth:** address code review feedback on auth flow stability ([d78c7b8](https://github.com/kunalverma2512/CodeLens/commit/d78c7b89bff186c20c200b73c062091c21e787ed))
* **auth:** enforce $eq and string guards in auth repository queries ([54a2fdb](https://github.com/kunalverma2512/CodeLens/commit/54a2fdbcc370b24683efd8d07cf51e0592484ac6))
* **auth:** fix missing-error precedence in sanitizeAuthQueryError ([40487e5](https://github.com/kunalverma2512/CodeLens/commit/40487e5438d7495b114ff5dac9375c4f19ae994e))
* **auth:** harden sessions, OTP, validation, and Express security ([10f1306](https://github.com/kunalverma2512/CodeLens/commit/10f13067e9eb788c5ed82c47075c6effaab35835))
* **auth:** harden sessions, OTP, validation, and Express security ([02c9674](https://github.com/kunalverma2512/CodeLens/commit/02c9674f37e102fa6b61aee2f0d8296eb96d0e2b))
* await SyncLock index build before scheduling sync job ([3836a26](https://github.com/kunalverma2512/CodeLens/commit/3836a26b6708be242942ec964404e7e595596c51))
* bind FAQ panel regions to toggles ([712bea4](https://github.com/kunalverma2512/CodeLens/commit/712bea4e0fc5a022712f7d78e523909c358f6e9a))
* **codeforces:** harden verification, fix dotted-key sync crash, and … ([aaca3de](https://github.com/kunalverma2512/CodeLens/commit/aaca3de5f64fba550ba820071afe46075253748d))
* **codeforces:** harden verification, fix dotted-key sync crash, and stabilize contests ([964b4b5](https://github.com/kunalverma2512/CodeLens/commit/964b4b58a35df5f761b4200ae298f55f157aab36))
* complete accessible email validation linkage in signup form ([582f158](https://github.com/kunalverma2512/CodeLens/commit/582f158890c6362984bd9bb1e3a321b834acd249))
* consistent param validation, index hygiene, async cleanup, a11y, and test coverage ([602947a](https://github.com/kunalverma2512/CodeLens/commit/602947a7c76f3971bccca45d7f5f13fa848450cd))
* consistent param validation, index hygiene, async cleanup, a11y, and test coverage for contest module ([a8f25cc](https://github.com/kunalverma2512/CodeLens/commit/a8f25ccf5c42157684df922fd22e1c83f6875a1e)), closes [#279](https://github.com/kunalverma2512/CodeLens/issues/279)
* contain FAQ page mobile width ([c9b6285](https://github.com/kunalverma2512/CodeLens/commit/c9b62859fc75000b6f1d388044604b6f35058887))
* Convert Contribute Code button to link opening GitHub repo ([4478328](https://github.com/kunalverma2512/CodeLens/commit/44783285b81cc17f911970a31284e9c952da3f60))
* Convert Contribute Code button to link opening GitHub repo ([6e18a17](https://github.com/kunalverma2512/CodeLens/commit/6e18a1703d7982a1007477171ba05af209a09fd1)), closes [#13](https://github.com/kunalverma2512/CodeLens/issues/13)
* correct api endpoint and response payload structure for playwright auth tests ([3f42953](https://github.com/kunalverma2512/CodeLens/commit/3f4295394ee98eb342eb7382828fb86827a66968))
* correct boolean handling for password validation accessibility states ([bb89095](https://github.com/kunalverma2512/CodeLens/commit/bb89095dd96c5c340464179de77c249165e4d517))
* correct formatDuration rounding to avoid invalid '60m' display ([f2f4845](https://github.com/kunalverma2512/CodeLens/commit/f2f4845db554957747d09c08b63f42a6e6af0f9a))
* cover authentication edge cases and add auth docs ([aef88a0](https://github.com/kunalverma2512/CodeLens/commit/aef88a0c2c30b9f51f06311180d2f207b7ac5dfb))
* cover authentication edge cases and add auth docs ([7fd9df2](https://github.com/kunalverma2512/CodeLens/commit/7fd9df27e6d2b7eb794c4b2c56ad5c044df679ca))
* defer setReverse/setIndex in LandingPage typewriter effect to resolve react-hooks/set-state-in-effect ([ac51e5d](https://github.com/kunalverma2512/CodeLens/commit/ac51e5d8d12d9d03ea938613c9c2aa16da2a53a1))
* **deps:** regenerate frontend lockfile with missing wasm optional deps for npm 12 ci ([c55945e](https://github.com/kunalverma2512/CodeLens/commit/c55945e1e577d980df5be84ad3712e86f9bea24a))
* **deps:** remove unused server packages and patch critical and high CVEs ([2a09f3a](https://github.com/kunalverma2512/CodeLens/commit/2a09f3a285c93e051f1cd1782efa3b2ae79bcd3c))
* fix component names, replace X symbol with Lucide icon, fix footer disabled links and hero title ([fc7241f](https://github.com/kunalverma2512/CodeLens/commit/fc7241f4769af4abd972696d24ebabec7c8920b0))
* **github:** harden OAuth flow, encrypt tokens, and fix sync pipeline ([36caf85](https://github.com/kunalverma2512/CodeLens/commit/36caf85b853713198caa8a9362137051706672c7))
* **github:** harden OAuth flow, encrypt tokens, and fix sync pipeline ([e8c37dd](https://github.com/kunalverma2512/CodeLens/commit/e8c37dd15ce2c88b8923e036ed3c0b8d5f732b4f))
* **github:** resolve CodeQL cookie alerts and frontend lint warnings ([50c2fa8](https://github.com/kunalverma2512/CodeLens/commit/50c2fa83f5eb066428a620c6bda749f4d36265f7))
* harden contest lifecycle reconciliation, dedupe reminder polling, cross-tab toast coordination, and complete division filters ([dab4115](https://github.com/kunalverma2512/CodeLens/commit/dab4115e6f8e4a682bd984d39c318acf51b786fb)), closes [#278](https://github.com/kunalverma2512/CodeLens/issues/278)
* harden contest lifecycle reconciliation, reminder polling, and category filtering ([abd1048](https://github.com/kunalverma2512/CodeLens/commit/abd104865f71d8799d66b2f453c058f3e5484f23))
* harden faq page navigation behavior ([311d34f](https://github.com/kunalverma2512/CodeLens/commit/311d34f6b1760fb0c27b675f53b7e3b2d2e82e98))
* improve carousel accessibility ([1a71596](https://github.com/kunalverma2512/CodeLens/commit/1a715966ce222f2783dbeb615259c351fb97aed4))
* improve difficulty badge visibility on selected problem rows ([abbccd8](https://github.com/kunalverma2512/CodeLens/commit/abbccd8fdd76f844b4815b6b968dcb68dfe008a2))
* improve difficulty badge visibility on selected problem rows ([58a0e99](https://github.com/kunalverma2512/CodeLens/commit/58a0e9994674eead796eb0aabeca7b5624f26edb))
* improve difficulty badge visibility when problem row is selected(hover) ([bb710dd](https://github.com/kunalverma2512/CodeLens/commit/bb710dd84434ae061a10c5deaf850afc13e525ef))
* improve email validation for incomplete domain cases ([2d1e560](https://github.com/kunalverma2512/CodeLens/commit/2d1e560104facd54f11d024726ef761fc1a410dd))
* improve forgot password validation flow and UX consistency ([ab0fb5c](https://github.com/kunalverma2512/CodeLens/commit/ab0fb5c7082dd80a947650169ba73e2dbad619f5))
* improve forgot password validation flow and UX consistency ([4a6818c](https://github.com/kunalverma2512/CodeLens/commit/4a6818c7b47e273c71f701bcc0fd279ab1280c7b))
* improve loader accessibility and remove debug logic ([4df82cd](https://github.com/kunalverma2512/CodeLens/commit/4df82cdf6832339084931a99724b81d84b78ce04))
* improve mega menu keyboard accessibility ([9b512e9](https://github.com/kunalverma2512/CodeLens/commit/9b512e94373b6108803fd8d9b199a4953fc51d9f))
* improve mobile navbar responsiveness ([7f2bafa](https://github.com/kunalverma2512/CodeLens/commit/7f2bafa67fdf2dcfe7df8ae1983ce9cc1c5a85dd))
* improve navbar accessibility and mobile behavior ([d30c533](https://github.com/kunalverma2512/CodeLens/commit/d30c5339f222fc5ba991428967689f8aa5253d11))
* improve newsletter email validation and accessibility handling ([3b838c7](https://github.com/kunalverma2512/CodeLens/commit/3b838c7776c9b9f404175a4c163e613201996a6a))
* improve signup validation flow and button state handling ([8cd985c](https://github.com/kunalverma2512/CodeLens/commit/8cd985c7163556af4693ecd8bd309aaa98c9e6ad))
* initialize scroll state on mount for scroll-to-top button ([ad82ffd](https://github.com/kunalverma2512/CodeLens/commit/ad82ffdc8053919e05faea2a761eff4d98196d0a))
* isolate tools underline styling from dropdown icon ([d01e3d2](https://github.com/kunalverma2512/CodeLens/commit/d01e3d2fe6acdd1145e70bbf33f06294ef4dea6b))
* mock /auth/me to return 401 on startup so login page renders correctly ([325b5f5](https://github.com/kunalverma2512/CodeLens/commit/325b5f5e095510c3f107ded8a2b028349e1dc8b7))
* polish FAQ accordion panel ([e4aae50](https://github.com/kunalverma2512/CodeLens/commit/e4aae50ce5afce0d279580388fd5e1cf0c711639))
* pre-deployment sanitization for Render ([3c852f1](https://github.com/kunalverma2512/CodeLens/commit/3c852f175ba608e342e1c1f6ac3e540f6849aa7b))
* pre-deployment sanitization for Render ([969fc55](https://github.com/kunalverma2512/CodeLens/commit/969fc559cf6d6111c5d24f655846126bd64b878f))
* prevent layout shift in newsletter validation feedback ([23268b5](https://github.com/kunalverma2512/CodeLens/commit/23268b54126b305dfb4ff40d460ab96138058afa))
* refactor search filters using custom useDebounce hook to prevent excessive rendering ([2e4c794](https://github.com/kunalverma2512/CodeLens/commit/2e4c794e590365b4e6d2b5f57e6c9633fb8fcab6))
* refactor search input logic using custom debounce hook ([1a6397d](https://github.com/kunalverma2512/CodeLens/commit/1a6397df95f7d6fb69288925cf4302b45d0d4eff))
* refine mobile navbar behavior ([327166e](https://github.com/kunalverma2512/CodeLens/commit/327166e3cf2428d7d47caf0527c027c5693a8411))
* remove invalid setDebouncedSearch call in clearAll ([a280210](https://github.com/kunalverma2512/CodeLens/commit/a2802100b2a491e18ddfc5474a65da5b327e7779))
* remove invalid setDebouncedSearch call in clearAll ([f07ab7b](https://github.com/kunalverma2512/CodeLens/commit/f07ab7b3bbf2150d23955c95774e552b2e1d706e))
* remove refresh token hash from prefetched user ([c9dd2c1](https://github.com/kunalverma2512/CodeLens/commit/c9dd2c1db05ffdf146a52781ec19534642ad4cc4))
* rename WhatIsCodeforcesSection typo and replace literal × with Lucide X icon in hero ([8af4f44](https://github.com/kunalverma2512/CodeLens/commit/8af4f4483089ee43da5170142c8cc4ca62b54cab))
* replace emoji icons with Lucide icons and fix Footer Link accessibility ([809856b](https://github.com/kunalverma2512/CodeLens/commit/809856b98aaf083a98bcaa4fde4c3880252a6d00))
* replace emojis with lucide icons, fix dashboard widget stretched layout, fix contest page hero background ([4d6cb0f](https://github.com/kunalverma2512/CodeLens/commit/4d6cb0f2ca2464c6d45caec25f009b789dee814b))
* replace hardcoded stats with timeless qualitative phrasing per maintainer request ([549ade6](https://github.com/kunalverma2512/CodeLens/commit/549ade60a5a832917db71b03c960c97046e0e970))
* replace mega menu dialog role with accessible region role ([5c04da4](https://github.com/kunalverma2512/CodeLens/commit/5c04da4bf9d9042b679a724cf4cd1f650be83bbc))
* resolve broken footer routes and configure CORS properly ([3c66347](https://github.com/kunalverma2512/CodeLens/commit/3c66347c001c2dba1763b195343a6e2d5dee6186))
* resolve broken footer routes and configure CORS properly ([25f5011](https://github.com/kunalverma2512/CodeLens/commit/25f50119ead353c793863f24c4e3f7433d61a319))
* resolve duplicate runSync declaration, add ownerId-scoped release, and handle SyncLock init failure gracefully ([fd7271d](https://github.com/kunalverma2512/CodeLens/commit/fd7271dfbbfb40c7ff10b5d5d88b45075badd085))
* resolve production nodemailer hanging on resend and disable logi… ([0aab70d](https://github.com/kunalverma2512/CodeLens/commit/0aab70d2d3ec4af3c8178fe8286b12e0f63addb4))
* resolve production nodemailer hanging on resend and disable login during resend ([b1548e6](https://github.com/kunalverma2512/CodeLens/commit/b1548e65e1a31e1201846a32dc815df9f88cd654))
* resolve react-hooks/purity violation in ContestReminderBell ([c9c75ba](https://github.com/kunalverma2512/CodeLens/commit/c9c75ba64d0e4e48232739f4bfc4437a6c81760d))
* restore focus on modal close and prevent background scroll ([a6ab439](https://github.com/kunalverma2512/CodeLens/commit/a6ab43939de4269cb91e5a8beb99434d2472039c))
* restore original working email transporter configuration ([f964d23](https://github.com/kunalverma2512/CodeLens/commit/f964d239d9cb921fe4a8d96fb17caf29f3bb5f34))
* restore signup validation and clean navbar route effect ([7072b02](https://github.com/kunalverma2512/CodeLens/commit/7072b02534f738e5493b6a1974a8b88dc47af778))
* revert vite host binding to allow localhost resolution in CI ([0f55cac](https://github.com/kunalverma2512/CodeLens/commit/0f55cac00747c9c2d0a9793ebdb4b27aec00e347))
* **route:** fixed the faq page route and added faq link in navbar ([2b0506e](https://github.com/kunalverma2512/CodeLens/commit/2b0506e5bc69b7733a33a9c51bc171254a9dc585))
* scroll-to-top accessibility and performance improvements ([47140ab](https://github.com/kunalverma2512/CodeLens/commit/47140abda46bac3db80a6db893cc362b8fa208cc))
* **security:** replace csurf with csrf-csrf and harden frontend auth … ([262c38b](https://github.com/kunalverma2512/CodeLens/commit/262c38b7a5018f8d48af0c83a4effdf8ad828d19))
* **security:** replace csurf with csrf-csrf and harden frontend auth client ([9e5197c](https://github.com/kunalverma2512/CodeLens/commit/9e5197c62dbeb8e04af6d80ec2f4dc9660433a64))
* **server:** resolve ERR_ERL_KEY_GEN_IPV6 crash in rate limiter ([66f7efe](https://github.com/kunalverma2512/CodeLens/commit/66f7efea91d41ec064cb9b32d39c5845d919b4d2))
* **server:** resolve ERR_ERL_KEY_GEN_IPV6 crash in rate limiter ([faca90a](https://github.com/kunalverma2512/CodeLens/commit/faca90a43128f1800a20e801cb00530db3b1f4e2))
* simplify newsletter email validation flow using native browser checks ([7d601a1](https://github.com/kunalverma2512/CodeLens/commit/7d601a16ed312b6fb7f61da5961b4d10d4d9da5a))
* soften final absolute privacy claim per CodeRabbit final review ([bd61497](https://github.com/kunalverma2512/CodeLens/commit/bd61497587b791029bf0009c81433b266ab4f2e1))
* strengthen forgot password validation and accessibility ([25823d7](https://github.com/kunalverma2512/CodeLens/commit/25823d78d6f0142f7a76e70d68b6c26270d59446))
* strengthen newsletter email validation handling ([324293f](https://github.com/kunalverma2512/CodeLens/commit/324293f56246f36018120cdd735cc151d120b20a))
* update Discord link implementation ([a97e532](https://github.com/kunalverma2512/CodeLens/commit/a97e532539471359da7ca0976cbcadc011d29f3a))
* update Discord link implementation and verification ([3a699f4](https://github.com/kunalverma2512/CodeLens/commit/3a699f4bb7d5c02a8979bd071a05139eac5ee519))
* update Discord links across Codelens ([23b9421](https://github.com/kunalverma2512/CodeLens/commit/23b94214b37608e9a454adb1588ce6b984aaaea1))
* update Discord links across Codelens ([c87a610](https://github.com/kunalverma2512/CodeLens/commit/c87a61050653568cdddf3959bc4ff4de3beda267))
* update Footer placeholder links and BugReportsPage scroll restoration ([102676c](https://github.com/kunalverma2512/CodeLens/commit/102676cab1093f0733fbb3da8461f80ff9bcc079))
* use express-rate-limit for github connect endpoint protection ([9a1568c](https://github.com/kunalverma2512/CodeLens/commit/9a1568c09d876af937a168f88eb5e62b8f08f9a9))
* use history back on FAQ page ([30c5e49](https://github.com/kunalverma2512/CodeLens/commit/30c5e49f287895611f67e6f9b8ec33bd211eddca))
* validate refresh token hash during silent refresh ([5729967](https://github.com/kunalverma2512/CodeLens/commit/5729967c9fea5f5be7e668a343d0b089aae7d794))
