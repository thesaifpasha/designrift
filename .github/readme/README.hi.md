<div align="center">

<a href="https://designrift.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../logo-dark.svg">
    <img src="../logo-light.svg" alt="designrift" height="52">
  </picture>
</a>

# एक रंग अंदर। पूरी दुनिया बाहर।

designrift एक रंग से design tokens का पूरा सेट बनाता है: ऐसे रंग जिनका एक नाम और एक काम होता है। लाइट और डार्क की गणना अलग-अलग होती है, और टेक्स्ट का कंट्रास्ट तब तक मापा और सुधारा जाता है जब तक वह आसानी से पढ़ा न जा सके। यही सेट किसी ऐप, पोस्टर, फ़िल्म या गेम में इस्तेमाल करें।

**[वेबसाइट](https://designrift.vercel.app) · [एडिटर](https://designrift.vercel.app/editor) · [गेम खेलें](https://designrift.vercel.app/editor#game) · [डॉक्स](https://designrift.vercel.app/docs)**

[English](../../README.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · हिन्दी

<a href="https://designrift.vercel.app/editor#game">
  <img src="games.webp" alt="चाँद के हैंगर में एक शूटर गेम और बर्फ़ीले दर्रे पर बॉस फ़ाइट अपने रंग बदलते हैं, नीचे एक रंग और उसके शेड">
</a>

<sub>किसी ने कुछ भी दोबारा पेंट नहीं किया। इन दोनों गेम की हर रोशनी एक design token है, और सिर्फ़ नीचे वाला रंग बदलता है। आप दोनों खेल सकते हैं।</sub>

</div>

## जो दिखता है, उसे रंगा जा सकता है

`#db0761` बताता है कि कोई चीज़ कैसी दिखती है। `primary` बताता है कि उसका काम क्या है। ऐप `primary` माँगता है, और कोई ब्रश, ऊन का धागा या चाँद पर लगा लैंप भी माँग सकता है। इसीलिए टोकन का एक ही सेट हर जगह काम करता है।

<a href="https://designrift.vercel.app/#graphics">
  <img src="films.webp" alt="ऑयल पेंट, पिक्सेल आर्ट, मिट्टी के बर्तन, वुडब्लॉक प्रिंट, जेलीफ़िश, बुनाई, दौड़ता घोड़ा, मार्बल पेपर और एक ऐनिमे लड़की, सब एक ही रंगों में">
</a>

नौ तकनीकें, टोकन का एक सेट, और चलते-चलते सबके रंग बदल जाते हैं। अपने काम के साथ यह कैसे करें, [गाइड](https://designrift.vercel.app/docs/graphics) में देखिए।

## रंग अपने साथ ले जाइए

[एडिटर](https://designrift.vercel.app/editor) में एक रंग चुनिए, **Use these colors** दबाइए और बताइए कि आप क्या रंग रहे हैं:

| आप बनाते हैं    | आपको मिलता है                                                                  |
| ------------ | ----------------------------------------------------------------------------- |
| ऐप या वेबसाइट | [shadcn/ui](https://ui.shadcn.com) के लिए पूरी लाइट और डार्क थीम, या एक CSS फ़ाइल |
| ग्राफ़िक्स      | Aseprite, Krita, GIMP और Inkscape के लिए पैलेट फ़ाइल                              |
| फ़िल्म         | DaVinci Resolve, Premiere Pro या OBS में कलर ग्रेडिंग के लिए LUT                    |
| गेम           | पैलेट फ़ाइल, और आपके इंजन और शेडर के लिए सारे टोकन JSON में                             |

यह मुफ़्त है। न अकाउंट चाहिए, न कोई key।

## अपने एजेंट को करने दीजिए

skill इंस्टॉल कीजिए:

```bash
npx skills add thesaifpasha/designrift
```

फिर अपने शब्दों में बताइए कि आप क्या चाहते हैं:

```text
इस ऐप को देर रात के जैज़ क्लब जैसा बना दो।
```

आपका एजेंट रंग चुनता है, उन्हें इंस्टॉल करता है और उन जगहों को बदल देता है जो नए रंग नहीं अपनातीं। skill इंस्टॉल नहीं करना चाहते, तो यह पेस्ट कीजिए:

```text
https://designrift.vercel.app/llms.txt पढ़ो और इस ऐप को देर रात के जैज़ क्लब जैसा बना दो।
```

## या ख़ुद कीजिए

shadcn/ui वाले प्रोजेक्ट में प्रीसेट को उसके नाम से इंस्टॉल कीजिए:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/dracula.json"
```

या अपने रंग से शुरू कीजिए:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/theme.json?color=d99a00&tint=full"
```

बाक़ी सब के लिए टोकन डाउनलोड कीजिए:

```bash
curl "https://designrift.vercel.app/api/theme?color=d99a00&format=hex&scales=1"
```

सिर्फ़ आपकी ग्लोबल स्टाइलशीट के रंग बदलते हैं। उसे नहीं छेड़ना चाहते, तो थीम [फ़ाइल के रूप में](https://designrift.vercel.app/docs#as-a-file) भी मिलती है, जिसे आप एक लाइन से इंपोर्ट कर सकते हैं।

## 150 से ज़्यादा प्रीसेट

<a href="https://designrift.vercel.app/editor#presets">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../presets-dark.svg">
    <img src="../presets-light.svg" alt="हर प्रीसेट के रंगों में designrift का निशान">
  </picture>
</a>

Stripe, Linear और Spotify से लेकर Dracula, Nord और Game Boy तक। नाम बस यह बताते हैं कि प्रीसेट किसके सार्वजनिक स्टाइल से प्रेरित है। इनमें से किसी से हमारा कोई संबंध नहीं है।

## इसे इंजन क्या बनाता है

- **हर रंग का एक काम है।** सतह, बॉर्डर, टेक्स्ट, चार्ट, सफलता, चेतावनी और ख़तरा, साथ ही hover, दबाने और focus के लिए अलग रंग।
- **लाइट और डार्क दो अलग सेट हैं।** दोनों को अलग-अलग सेट किया जाता है, बस उल्टा नहीं किया जाता।
- **सब पढ़ा जा सकता है।** टेक्स्ट और बैकग्राउंड की हर जोड़ी WCAG AA पूरा करती है। टेस्ट इसे रंगों की पूरी रेंज पर जाँचते हैं।
- **यह गणित है, इत्तफ़ाक़ नहीं।** एक ही पता हमेशा वही रंग देता है, बीच में कोई AI नहीं।
- **किसी पर निर्भर नहीं।** आपको सीधी-सादी वैल्यू मिलती हैं। हमें हटा दीजिए, रंग आपके पास रहेंगे।

[डॉक्स](https://designrift.vercel.app/docs) अंग्रेज़ी में हैं। designrift को चलाने, होस्ट करने या बेहतर बनाने का तरीक़ा [अंग्रेज़ी README](../../README.md#run-it-yourself) में है।

## लाइसेंस

इस्तेमाल कीजिए, बदलिए, बेचिए। बस एक शर्त है: कोड की हर कॉपी में Saif Pasha के नाम वाली सूचना बनी रहे। यही [MIT लाइसेंस](../../LICENSE) है। आपकी बनाई थीम आपकी हैं।

[Saif Pasha](https://saifpasha.com) ने बनाया।
