# Link & Page Safety (ការពារលីង និងទំព័រ ពីការកែច្រានពីក្រៅ)

## គោលការណ៍ស្នូល

1. **Content Security Policy (CSP) ជា hash allow-list**
   - `/s/:token` និង `/rq/:token` អនុញ្ញាតឲ្យរត់តែ `<script>`/`<style>` ដែលមាន hash (`sha256`) ត្រូវគ្នានឹងកូដក្នុង `share-server.mjs` ប៉ុណ្ណោះ
   - កូដក្រៅ (បញ្ចូលតាម URL បរទេស, extension, proxy ជ្រៀតជ្រែក) មិនអាចរត់បានទេ សូម្បីចាក់បញ្ចូលតាមវិធីណាក៏ដោយ

2. **គ្មានស្គ្រីបភាគីទីបី (third-party script)**
   - ទំព័រមិនហៅ CDN, analytics, ឬ tracker ណាមួយឡើយ
   - មានតែ OpenStreetMap iframe (សម្រាប់បង្ហាញផែនទី) ជាធនធានខាងក្រៅតែមួយគត់

3. **`Referrer-Policy: no-referrer`**
   - តំណ/token មិនលេចធ្លាយទៅគេហទំព័រផ្សេង តាមរយៈ referrer header ឡើយ

4. **Token មិនដែលផ្ញើឡើងវិញ ក្រោយបង្កើត**
   - `token` (raw) បង្ហាញតែម្ដងកាលបង្កើត Link/Request, server រក្សាទុកតែ hash
   - ដូច្នេះ ទោះ database leak ក៏អ្នកវាយប្រហារមិនអាចយក token ត្រឡប់ទៅប្រើបានទេ

5. **Domain តែមួយ ច្បាស់លាស់**
   - លីងទាំងអស់ត្រូវចេញពី domain/tunnel ដែលខ្លួនឯងគ្រប់គ្រង (មិនប្រើ URL shortener ភាគីទីបី ព្រោះវាអាចប្ដូរទិសទៅ site មេរោគដោយអ្នកផ្ដល់សេវា shortener ខ្លួនឯង)
   - បើប្ដូរ domain/tunnel ញឹកញាប់ ត្រូវប្រាប់អ្នកទទួលឲ្យច្បាស់ ជៀសវាងគេជឿ domain ក្លែងក្លាយ (phishing)

6. **ការពារពី App Store ក្លែងក្លាយ / កំណែកែច្រានលាក់មេរោគ**
   - លេខកូដ app មិនត្រូវបោះផ្សាយតាម store ក្រៅផ្លូវការ (APK mirror, Telegram channel ចែកកម្មវិធី) ព្រោះអាចត្រូវបានគេបំពាក់មេរោគបន្ថែមទៅក្នុង APK ហើយចែកបន្ត
   - បើចែកជា APK ផ្ទាល់ ត្រូវភ្ជាប់ hash (sha256) ឯកសារ ឲ្យអ្នកទទួលផ្ទៀងផ្ទាត់មុនដំឡើង

## គោលការណ៍មិនអនុញ្ញាត (Non-negotiable)

- មិនអនុញ្ញាតឲ្យបន្ថែម script ភាគីទីបី ឬ CDN ណាមួយទៅក្នុង `LINK_PAGE`/`REQUEST_PAGE` ដោយគ្មានការពិនិត្យសុវត្ថិភាពជាមុន
- មិនអនុញ្ញាតឲ្យបិទ/ចុះខ្សោយ CSP ដើម្បីដោះស្រាយ bug ណាមួយឡើយ (ត្រូវដោះស្រាយដោយកែ hash ឲ្យត្រូវ មិនមែនដោះ CSP ចោល)
- មិនចែកចាយ APK/ឯកសារដំឡើងតាមប្រភពដែលមិនមែនជា official repo (GitHub Releases របស់ខ្លួនឯង) ឡើយ

## Test coverage ដែលត្រូវមាន

- [ ] CSP header មានវត្តមាននៅគ្រប់ response នៃ `/s/:token` និង `/rq/:token`
- [ ] hash ក្នុង CSP ត្រូវគ្នានឹង inline script/style បច្ចុប្បន្ន (បើកែកូដហើយភ្លេចកែ hash → test ត្រូវ fail)
- [ ] response header មាន `Referrer-Policy: no-referrer`
