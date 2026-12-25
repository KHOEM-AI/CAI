// KHOEM-AI UI language: km (default, the original text in the page) / en. Chinese (zh) is added last.
// How it works: the page keeps its Khmer text. When the language is not km, every Khmer text, placeholder and
// title in the page (also text made later by scripts, toasts, confirm/alert/prompt) is translated by this
// dictionary. Switching back to km restores the original text. Unknown Khmer is listed by __i18n.missing().
(function (root) {
  const KMRE = /[\u1780-\u17FF]/;

  // E = whole text must match (short words). P = phrase anywhere in the text (longest phrase wins).
  const E = {
    "បញ្ចប់": "Finish", "១": "1", "ផែនទី": "Map", "ផ្ញើ": "Send", "ផ្ទាល់": "Live", "👥 ផ្ទាល់": "👥 Live",
    "ឈ្មោះទីកន្លែង": "Place name", "ទីតាំងឧបករណ៍": "Device location", "វាយដោយដៃ": "Type manually",
    "ក្នុងរូប": "In photo", "បិទ": "Stop", "យល់ព្រម": "Accept", "បដិសេធ": "Decline", "ទប់ស្កាត់": "Block",
    "បោះបង់": "Cancel", "ដោះចេញ": "Unblock", "ចាកចេញ": "Sign out", "វត្ថុ": "objects", "បន្ថែម": "Add",
    "សម្អាត": "Clear", "ជួយ": "Help", "រូប": "photos", "គ្មាន": "none", "ឯកសារ": "File", "ទំហំ": "Size",
    "កាមេរ៉ា": "Camera", "ថតនៅ": "Taken", "មិនទាន់មាន": "None yet", "គ្មានទីតាំង": "No location",
    "មិនទាន់មានទីតាំង": "No location yet", "ឥឡូវ": "now", "ចាស់": "old", "(នេះ)": "(this one)",
    "មនុស្ស": "person", "ឆ្មា": "cat", "ឆ្កែ": "dog", "បក្សី": "bird", "សេះ": "horse", "ចៀម": "sheep", "គោ": "cow",
    "ដំរី": "elephant", "ដប": "bottle", "ពែង": "cup", "កាំបិត": "knife", "កន្ត្រៃ": "scissors", "ទូរស័ព្ទ": "phone",
    "កុំព្យូទ័រ": "laptop", "ទូរទស្សន៍": "TV", "ចេក": "banana", "ផ្លែប៉ោម": "apple", "ក្រូច": "orange", "ឡាន": "car",
    "ម៉ូតូ": "motorcycle", "កង់": "bicycle", "ឡានដឹកទំនិញ": "truck", "ឡានក្រុង": "bus", "រុក្ខជាតិ": "plant",
    "ភាពស្រដៀង": "Similarity", "កម្ពុជា": "Cambodia", "ពិនិត្យលេខ": "Check number", "ទទួល": "Received",
    "បញ្ឈប់": "Stop", "ចម្លង/ចែក": "Copy / share", "មើល metadata ទាំងអស់": "View all metadata",
    "ការកំណត់": "Settings", "ភាសា": "Language", "ពណ៌យប់/ថ្ងៃ": "Day / night",
  };

  const P = [
    // ---- camera / 360 / counting ----
    ["ថតរូប ឬជ្រើសរូបដើម្បីចាប់ផ្តើម", "Take or choose a photo to start"],
    ["បង្វិលខ្លួនជុំវិញ ថតរូបម្តងមួយៗ ។ រូបជាន់គ្នាអាចធ្វើឱ្យរាប់ស្ទួន ដូច្នេះកែលេខ +/− ក្រោយ ។", "Turn around and take one photo at a time. Overlapping photos can be counted twice, so adjust the number with +/− afterwards."],
    ["គ្រប់ហើយ ចុច \"បញ្ចប់\"", "All done, tap \"Finish\""],
    ["រូប · ចុច \"បញ្ចប់\"", "photos · tap \"Finish\""],
    ["បញ្ចប់ 360° · កែលេខ +/− ហើយ Save", "360° finished · adjust the numbers with +/− then Save"],
    ["កំពុងទាញម៉ូដែល (ត្រូវអ៊ីនធឺណិតលើកដំបូង)…", "Downloading model (needs internet the first time)…"],
    ["ទាញមិនបាន", "Could not download"],
    ["កំពុងស្កេនឡើងវិញ…", "Rescanning…"],
    ["ស្កេនឡើងវិញរួច · លទ្ធផលចាស់នៅរក្សា", "Rescan done · old results are kept"],
    ["ស្កេនមិនបាន:", "Scan failed:"],
    ["ឯកសារមិនត្រឹមត្រូវ (ត្រូវជារូប ≤ 25MB)", "Invalid file (must be an image ≤ 25MB)"],
    ["កំពុងវិភាគ", "Analysing"],
    ["វិភាគមិនបាន:", "Analysis failed:"],
    ["វិភាគរួច · សូមពិនិត្យលទ្ធផល", "Analysis done · please check the results"],
    ["រាប់វត្ថុអ្វីក៏បាន", "Count anything"],
    ["១) ជ្រើសរបៀប · ២) អូសគូសប្រអប់", "1) Choose a mode · 2) Drag a box"],
    ["តឹងៗ", "tightly"],
    ["ជុំវិញវត្ថុ", "around object"],
    ["ដែលចង់រាប់ → app រកវត្ថុដូចគ្នាទាំងអស់ · ៣) ចុចលើវង់ = លុប · ចុចកន្លែងទទេ = បន្ថែម", "you want to count → the app finds all similar objects · 3) tap a circle = remove · tap an empty spot = add"],
    ["▢ រូបរាង · វត្ថុដូចគ្នា", "▢ Shape · same objects"],
    ["🎨 ពណ៌ · ថ្ម ផ្លែ ផ្កា គ្រួស", "🎨 Colour · stones, fruit, flowers, gravel"],
    ["ភាពស្រដៀង", "Similarity"],
    ["ចុះទាប = រកបានច្រើន (អាចលើស) · ឡើងខ្ពស់ = តឹង (អាចខ្វះ)", "Lower = finds more (may over-count) · Higher = strict (may miss some)"],
    ["ភាពអត់ធ្មត់ពណ៌", "Colour tolerance"],
    ["ទាប = តឹង (ខ្វះ) · ខ្ពស់ = ទទួលពណ៌ជិតៗ (អាចលើស) · ល្អសម្រាប់វត្ថុរាងមិនដូចគ្នា ពណ៌ដូចគ្នា ជាប់គ្នាបាន", "Low = strict (may miss) · High = accepts similar colours (may over-count) · good for objects of different shapes with the same colour that touch each other"],
    ["ឈ្មោះវត្ថុ (ឧ. សរសៃដែក)", "Object name (e.g. rebar)"],
    ["បន្ថែមទៅលទ្ធផល", "Add to results"],
    ["▢ រូបរាង៖ វត្ថុដូចគ្នា (សរសៃដែក ប្រអប់ បំពង់) · 🎨 ពណ៌៖ ថ្ម គ្រួស ផ្លែ ផ្កា ស្លឹក (រាងមិនដូចគ្នា ពណ៌ដូចគ្នា) · ដំណើរការលើវត្ថុអ្វីក៏បាន ដោយគ្មានម៉ូដែល · ខ្សាច់/គ្រាប់ល្អិតៗ រាប់មិនបាន · ត្រូវតែពិនិត្យលទ្ធផលជាមួយភ្នែក ។", "▢ Shape: identical objects (rebar, boxes, tubes) · 🎨 Colour: stones, gravel, fruit, flowers, leaves (different shapes, same colour) · works on any object without a model · sand/tiny grains cannot be counted · always check the result by eye."],
    ["គូសប្រអប់ជុំវិញវត្ថុ ១ ឡើងវិញ ឬចុចរាប់ដោយដៃ", "Draw a box around 1 object again, or tap to count by hand"],
    ["កំពុងរាប់…", "Counting…"],
    ["ប្រអប់ដែលគូសរាបស្មើពេក (គ្មានលម្អិត) · គូសជុំវិញវត្ថុឱ្យឃើញគែម ឬសាកល្បងរបៀប 🎨 ពណ៌", "The box is too flat (no detail) · draw it so the object's edges are visible, or try the 🎨 Colour mode"],
    ["ប្រអប់តូចពេក · គូសធំជាងនេះ ឬថតរូបឱ្យជិតជាងនេះ", "Box too small · draw a bigger one or take the photo closer"],
    ["រួច · ចុចលើវង់ = លុប · ចុចកន្លែងទទេ = បន្ថែម · រំកិលរបារខាងក្រោមដើម្បីកែ", "done · tap a circle = remove · tap an empty spot = add · move the slider below to adjust"],
    ["រាប់មិនបាន:", "Could not count:"],
    ["មិនទាន់មានអ្វីត្រូវរាប់", "Nothing to count yet"],
    ["AI មិនឃើញវត្ថុក្នុងរូបនេះ (ម៉ូដែលស្គាល់តែ ~80 ប្រភេទ) · ប្រើ 🎯 រាប់អ្វីក៏បាន ឬសាកស្កេនឡើងវិញ ឬបន្ថែមដោយដៃ", "The AI sees no objects in this photo (the model knows only ~80 kinds) · use 🎯 Count anything, rescan, or add by hand"],
    ["រូបងងឹតពេក (ប៉ាន់ស្មាន)", "Photo too dark (estimate)"],
    ["រូបអាចព្រិល (ប៉ាន់ស្មាន)", "Photo may be blurry (estimate)"],
    ["មានវត្ថុដែល AI មិនសូវប្រាកដ (<60%) · សូមពិនិត្យ ឬស្កេនឡើងវិញ", "Some objects the AI is not sure about (<60%) · please check or rescan"],
    ["បានដក", "Removed"],
    ["ប្រអប់ដែលប្រហែលស្ទួន", "likely duplicate boxes"],
    ["រូបច្រើន៖ វត្ថុដូចគ្នាក្នុងរូបជាន់គ្នាអាចរាប់ស្ទួន (មិនអាចពិនិត្យដោយស្វ័យប្រវត្តិ)", "Several photos: the same object in overlapping photos can be counted twice (cannot be checked automatically)"],
    ["គ្មានវត្ថុ", "No objects"],
    ["% = កម្រិតជឿជាក់របស់ AI មិនមែនភាពត្រឹមត្រូវដែលធានាទេ", "% = the AI's confidence, not guaranteed accuracy"],
    ["បន្ថែមដោយដៃ (ឧ. ដើមឈើ)", "Add by hand (e.g. tree)"],
    ["📍 មិនអាចកំណត់ទីតាំងពី GPS របស់រូបនេះបានទេ", "📍 The location cannot be determined from this photo's GPS"],
    ["មិនអាចកំណត់ទីតាំងពី GPS របស់រូបនេះបានទេ", "The location cannot be determined from this photo's GPS"],
    ["(GPS ក្នុងរូប)", "(GPS in photo)"],
    ["ទីតាំងដែលអ្នកបញ្ចូល (មិនមែនពី GPS របស់រូប):", "Location you entered (not from the photo's GPS):"],
    ["រាប់អ្វីក៏បាន", "Count anything"],
    ["ជួយ (មិនទាន់មាន)", "Help (not available yet)"],
    ["Rescan៖ ប្តូរ Confidence ក្នុង Settings រួចស្កេនម្តងទៀត · លទ្ធផលចាស់នៅរក្សា", "Rescan: change Confidence in Settings, then scan again · old results are kept"],
    ["រក្សាទុកក្នុងទូរស័ព្ទរួច (KI មិនទាន់មាន /scans)", "Saved on this phone (KI has no /scans yet)"],
    ["រក្សាទុកក្នុងទូរស័ព្ទ", "Saved on this phone"],
    ["រក្សាទុកក្នុង KI", "Saved to KI"],
    ["KI មិនឆ្លើយតប · រក្សាក្នុងទូរស័ព្ទរួច", "KI is not responding · saved on this phone"],
    ["នាំចេញរួច", "Exported"],
    ["(គ្មាន GPS)", "(no GPS)"],
    ["ផ្ញើរូបចុងក្រោយទៅ AI ខាងក្រៅ ដើម្បីស្គាល់ និងរាប់?", "Send the last photo to an external AI to recognise and count?"],
    ["AI កំពុងមើលរូបចុងក្រោយ…", "The AI is looking at the last photo…"],
    ["AI មិនឃើញអ្វី", "The AI sees nothing"],
    ["AI រាប់ (ប្រហែល មិនមែន 100%):", "AI count (approximate, not 100%):"],
    ["· កែបាន", "· editable"],
    ["AI មិនទាន់ដំណើរការ:", "The AI is not working yet:"],
    ["មិនទាន់មានរូប", "No photo yet"],
    ["មានវត្ថុ", "Objects"],
    ["មាន GPS", "Has GPS"],
    ["គ្មាន GPS", "No GPS"],
    ["គ្មានប្រវត្តិ", "No history"],
    ["មិនទាន់មានលទ្ធផល", "No results yet"],
    ["● KI ភ្ជាប់", "● KI connected"],
    ["លុបប្រវត្តិទាំងអស់?", "Delete all history?"],
    ["ថតរូបជាមុន", "Take a photo first"],
    ["ស្វែងរក (ពេលវេលា / ប្រភេទ)", "Search (time / type)"],
    ["កាមេរ៉ា", "Camera"],
    // ---- GPS tab ----
    ["ផ្ញើទីតាំងឧបករណ៍ទៅ KI", "Send device location to KI"],
    ["ផ្ញើតែពេលអ្នកចុចប៊ូតុងនេះប៉ុណ្ណោះ · មិនផ្ញើស្វ័យប្រវត្តិ ។", "Sent only when you press this button · never sent automatically."],
    ["GPS ក្នុងរូប = កន្លែងដែលថតរូប មិនមែនទីតាំងពិតរបស់វត្ថុនីមួយៗ ។ Android/Chrome ច្រើនតែលុប GPS ពីរូបដែលជ្រើស ឬថតតាម browser ។ ទីតាំងឧបករណ៍/ដោយដៃមិនមែនជា GPS របស់រូបទេ ។ ផែនទី និងឈ្មោះទីកន្លែងផ្ញើកូអរដោនេទៅ OpenStreetMap តែពេលអ្នកចុច ។", "Photo GPS = where the photo was taken, not the real location of each object. Android/Chrome often removes GPS from photos you pick or take through the browser. Device/manual location is not the photo's GPS. Map and place name send coordinates to OpenStreetMap only when you tap."],
    ["កំពុងយកទីតាំង…", "Getting location…"],
    ["យកទីតាំងមិនបាន (បើកការអនុញ្ញាត GPS)", "Could not get location (allow GPS permission)"],
    ["ផ្ញើទីតាំងទៅ KI ✔", "Location sent to KI ✔"],
    ["KI មិនឆ្លើយតប", "KI is not responding"],
    ["បានទីតាំង", "Location received"],
    ["lat,lon (ឧ. 11.5564,104.9282)", "lat,lon (e.g. 11.5564,104.9282)"],
    ["ទម្រង់មិនត្រឹមត្រូវ", "Invalid format"],
    ["លុបធាតុនេះ?", "Delete this item?"],
    ["ផ្ញើកូអរដោនេទៅ OpenStreetMap ដើម្បីរកឈ្មោះទីកន្លែង?", "Send the coordinates to OpenStreetMap to look up the place name?"],
    ["រកមិនឃើញឈ្មោះ", "Name not found"],
    ["រកមិនបាន (ត្រូវអ៊ីនធឺណិត)", "Lookup failed (needs internet)"],
    ["បានចម្លង link ទីតាំង", "Location link copied"],
    ["ទីតាំង:", "Location:"],
    // ---- settings ----
    ["· កំណត់ថេរ ដូចគ្នាគ្រប់ឧបករណ៍", "· fixed, same on every device"],
    ["បូក (sum)", "Sum"],
    ["ធំបំផុតក្នុងរូបមួយ (max)", "Largest in one photo (max)"],
    ["ដកប្រអប់ដែលប្រហែលស្ទួន (IoU > 0.6)", "Remove likely duplicate boxes (IoU > 0.6)"],
    ["រក្សា/នាំចេញ GPS (បិទជាលំនាំដើម)", "Keep/export GPS (off by default)"],
    ["រូបដើមមិនត្រូវបានកែទេ · វិភាគលើច្បាប់ចម្លងក្នុង Memory ។", "Original photos are never modified · analysis runs on a copy in memory."],
    ["លុបប្រវត្តិ", "Clear history"],
    // ---- share tab ----
    ["ចែករំលែកទីតាំង · ឧបករណ៍", "Share location · Devices"],
    ["កំពុងភ្ជាប់ server…", "Connecting to server…"],
    ["ចែករំលែកទីតាំងខ្ញុំ", "Share my location"],
    ["អ៊ីមែលអ្នកទទួល", "Recipient email"],
    ["កន្លះម៉ោង", "30 min"],
    ["១ ម៉ោង", "1 hour"],
    ["ទៅវិញទៅមក (គេឃើញខ្ញុំ ហើយខ្ញុំឃើញគេ)", "Both ways (they see me and I see them)"],
    ["ទុកអេក្រង់បើកពេលកំពុងចែករំលែក", "Keep the screen on while sharing"],
    ["អ្នកទទួលត្រូវចុច \"យល់ព្រម\" ជាមុន ទើបឃើញទីតាំង។ 24/7 បន្តរហូតដល់ចុច \"បិទ\"។ ទីតាំងផ្ញើបានតែពេល app នេះបើក។", "The recipient must tap \"Accept\" first before they can see your location. 24/7 continues until you tap \"Stop\". Location is only sent while this app is open."],
    ["បិទការចែករំលែកទាំងអស់?", "Stop all sharing?"],
    ["បិទការចែករំលែកទាំងអស់", "Stop all sharing"],
    ["គេចែករំលែកមកខ្ញុំ", "Shared with me"],
    ["ឧបករណ៍របស់ខ្ញុំ", "My devices"],
    ["ឈ្មោះឧបករណ៍នេះ", "This device's name"],
    ["ឈប់តាមដានឧបករណ៍នេះ", "Stop tracking this device"],
    ["តាមដានឧបករណ៍នេះ", "Track this device"],
    ["ឃើញទីតាំងបានតែពេល app បើកលើឧបករណ៍នោះ ហើយមានអ៊ីនធឺណិត។ ឧបករណ៍ដែលមិនអាចបើក app (កាមេរ៉ា ។ល។) ចុច", "Location is visible only while the app is open on that device and it has internet. For devices that cannot run the app (cameras, etc.) tap"],
    ["ដើម្បីបាន key សម្រាប់ផ្ញើទីតាំងដោយ HTTP។", "to get a key for sending location over HTTP."],
    ["បានទប់ស្កាត់", "Blocked"],
    ["រង់ចាំគេយល់ព្រម", "Waiting for them to accept"],
    ["កំពុងចែករំលែក", "Sharing"],
    ["ចែករំលែកត្រឡប់", "Share back"],
    ["· ទៅវិញទៅមក", "· both ways"],
    ["ចាស់ · ទំនងបិទ", "old · probably closed"],
    ["បានផ្ញើសំណើ · រង់ចាំគេយល់ព្រម", "Request sent · waiting for them to accept"],
    ["បានផ្ញើសំណើត្រឡប់", "Request sent back"],
    ["បានបិទទាំងអស់", "All stopped"],
    ["ចែករំលែកមិនបាន", "Could not share"],
    ["អ៊ីមែលមិនត្រឹមត្រូវ", "Invalid email"],
    ["មិនអាចចែករំលែកទៅខ្លួនឯងបានទេ", "You cannot share with yourself"],
    ["មានសំណើនេះរួចហើយ", "This request already exists"],
    ["ច្រើនពេក សូមបិទខ្លះសិន", "Too many, please stop some first"],
    ["រកមិនឃើញ", "Not found"],
    ["ញឹកពេក សូមរង់ចាំបន្តិច", "Too fast, please wait a moment"],
    ["សូមចូលម្តងទៀត", "Please sign in again"],
    ["មិនអនុញ្ញាត", "Not allowed"],
    ["ចូលមិនបាន (Google មិនទទួលស្គាល់)", "Cannot sign in (Google did not recognise it)"],
    ["server មិនទាន់មាន Google Client ID", "The server has no Google Client ID yet"],
    ["server មិនឆ្លើយតប (", "Server not responding ("],
    [") · រត់ ./ai.sh restart", ") · run ./ai.sh restart"],
    ["ត្រូវដាក់ Google Client ID ក្នុង ~/.cai-google-client-id ហើយ ./ai.sh restart", "Put the Google Client ID in ~/.cai-google-client-id then run ./ai.sh restart"],
    ["ទាញ Google មិនបាន (ត្រូវអ៊ីនធឺណិត)", "Could not load Google (needs internet)"],
    ["ចូលមិនបាន:", "Cannot sign in:"],
    ["ចូលដោយគណនី Google របស់បង · app មិនទទួល password ទេ", "Sign in with your Google account · this app never accepts a password"],
    ["Server URL ត្រូវចាប់ផ្តើមដោយ http:// ឬ https://", "Server URL must start with http:// or https://"],
    ["# key បង្ហាញតែម្តង · ចម្លងទុក · ប្រើបានតែផ្ញើទីតាំងរបស់ឧបករណ៍នេះ", "# the key is shown once · copy it · it can only send this device's location"],
    ["បាន key · ចម្លងទុក", "Key created · copied"],
    // ---- photo origin / locate ----
    ["លេខរូបថត", "Photo number"],
    ["ជ្រើសបានច្រើនរូប · ទម្លាក់ ឬ Paste រូបពីកម្មវិធីផ្សេងបាន", "Choose several photos · drop or paste photos from other apps"],
    ["តំណរូបផ្ទាល់ (https://...)", "Direct image link (https://...)"],
    ["🔍 វិភាគ", "🔍 Analyse"],
    ["📍 ថតនៅទីណា", "📍 Where was it taken"],
    ["រកប្រភពតាមរូប (បើកហើយបញ្ចូលរូបដដែល)៖", "Find the source by image (open, then upload the same photo):"],
    ["📱 ប្រើទីតាំងទូរស័ព្ទឥឡូវ", "📱 Use this phone's location now"],
    ["វាយឈ្មោះកន្លែង", "Type a place name"],
    ["🔎 ស្វែងរកឈ្មោះ", "🔎 Search name"],
    ["ឬចុចលើផែនទីខាងក្រោម៖", "or tap the map below:"],
    ["💾 រក្សាទុក (ប៉ាន់ស្មាន)", "💾 Save (estimate)"],
    ["ដាក់លេខរូបថតជាមុន", "Enter the photo number first"],
    ["ដាក់លេខរូបថត", "Enter the photo number"],
    ["រក្សាទុកមិនបាន", "Could not save"],
    ["រក្សាទុក", "Saved"],
    ["មានភស្តុតាង", "has evidence"],
    ["ប៉ាន់ស្មាន", "estimate"],
    ["ទទួលរូប", "Received photos:"],
    ["· ចុច វិភាគ", "· tap Analyse"],
    ["កំពុងទាញរូប...", "Downloading the photo..."],
    ["មិនមែនតំណរូបផ្ទាល់", "Not a direct image link"],
    ["(គេហទំព័រអាចហាមឃាត់) · ទាញរូបជា File ដោយដៃ ឬតាម Termux រួចជ្រើសវិញ", "(the website may block it) · download the photo as a file by hand or via Termux, then choose it again"],
    ["ទាញមិនបាន:", "Download failed:"],
    ["ស្កែន", "Scanned"],
    ["រូបមានភស្តុតាង", "photos with evidence"],
    ["រូបគ្មាន GPS ស្កេនម្តងមួយៗដើម្បីបញ្ចូលដោយដៃ", "photos without GPS · scan one at a time to enter by hand"],
    ["ជ្រើសរូបជាមុន", "Choose a photo first"],
    ["រូបគ្មាន GPS ជ្រើសវិធីខាងក្រោម (រក្សាទុកជា ប៉ាន់ស្មាន)", "The photo has no GPS · choose a method below (saved as estimate)"],
    ["• ម៉ោង:", "• Time:"],
    ["• ទូរស័ព្ទថត:", "• Phone:"],
    ["• ទីកន្លែងក្នុងឯកសារ:", "• Place in file:"],
    ["• ស្ថានភាព:", "• Status:"],
    ["ស្ថានភាព:", "Status:"],
    ["មិនទាន់ដឹង", "Unknown"],
    ["កំពុងរកទីតាំងទូរស័ព្ទ...", "Finding the phone's location..."],
    ["ទីតាំងទូរស័ព្ទ ត្រូវប្រើបើបងនៅកន្លែងថតពិត", "Use the phone's location only if you are at the place where it was taken"],
    ["មិនបានទីតាំងទូរស័ព្ទ:", "Could not get the phone's location:"],
    ["រកមិនឃើញឈ្មោះនេះ (ឬត្រូវចូលគណនី)", "Name not found (or sign in required)"],
    ["កំហុស:", "Error:"],
    ["រកមិនឃើញលេខនេះ", "Number not found"],
    ["ប្រភព:", "source:"],
    ["ជ្រើស:", "Chosen:"],
    ["ភស្តុតាង", "evidence"],
    ["ម្ចាស់បិទ Location tags ឬកម្មវិធីលុប GPS។ សួរម្ចាស់ផ្ញើរូបដើមជា File ឬមើល Google Maps Timeline ម៉ោង", "The owner turned off Location tags or an app removed the GPS. Ask the owner to send the original as a File, or check Google Maps Timeline at"],
    ["ម៉ោងមិនមែនពេលថត ហើយគ្មានទីតាំង។ ត្រូវរករូបដើម។", "The time is not the shooting time and there is no location. Find the original photo."],
    ["ឲ្យម្ចាស់ផ្ញើជា File/Document ជំនួសរូប ព្រោះ", "Ask the owner to send it as a File/Document instead of a photo, because"],
    ["បង្រួមរូបនិងលុប GPS។", "shrinks photos and removes GPS."],
    ["ដឹងទីតាំងពីរូបមិនបានទេ។ សួរប្រភពដើម ឬស្វែងរកតាមអ្វីដែលឃើញក្នុងរូប។", "The location cannot be known from the photo. Ask the original source, or search by what is visible in the photo."],
    ["មាន EXIF ខ្លះ តែគ្មាន GPS។", "Some EXIF data, but no GPS."],
    ["ឈ្មោះជាលេខរត់ មិនមែនឈ្មោះកាមេរ៉ាដើមទេ។ ដើម្បីរក្សា GPS៖ (១) បើក Camera → Location tags (២) ថតរូបថ្មី (៣) ជ្រើសតាម Files/Documents មិនមែន Photos។", "The name is a running number, not the original camera name. To keep GPS: (1) turn on Camera → Location tags (2) take a new photo (3) choose it via Files/Documents, not Photos."],
    ["ឯកសារមានអត្ថបទទីកន្លែង៖", "The file contains place text:"],
    ["(ចុចស្វែងរកឈ្មោះ)។", "(tap Search name)."],
    ["មានភស្តុតាង (EXIF GPS)", "Has evidence (EXIF GPS)"],
    ["រូបថតពិត តែគ្មាន GPS", "Real photo, but no GPS"],
    ["ទំនងជា screenshot ឬរូបរក្សាទុកឡើងវិញ", "Probably a screenshot or a re-saved photo"],
    ["ទំនងជាឆ្លងកាត់", "Probably passed through"],
    ["(កម្មវិធីលុប EXIF)", "(an app that removes EXIF)"],
    ["ត្រូវបានលុប metadata ទាំងអស់", "All metadata has been removed"],
    ["មិនទាន់មានភស្តុតាងគ្រប់គ្រាន់", "Not enough evidence yet"],
    ["(ទុកចិត្តបាន)", "(trustworthy)"],
    ["(ម៉ោងបង្កើតឯកសារ មិនមែនពេលថត)", "(file creation time, not the shooting time)"],
    ["(ម៉ោងកែឯកសារ មិនមែនពេលថត)", "(file modified time, not the shooting time)"],
    ["ទំនងជាពេលទទួល មិនមែនពេលថត", "probably the receiving time, not the shooting time"],
    ["(ម៉ោងក្នុងឈ្មោះ", "(time in the name of"],
    ["ឧបករណ៍/កម្មវិធី", "Device / app"],
    ["ម៉ាក:", "Make:"], ["ម៉ូដែល:", "Model:"], ["កែវថត:", "Lens:"], ["កម្មវិធីបង្កើត:", "Created by:"],
    ["កម្មវិធី (ទាយពីឈ្មោះ):", "App (guessed from the name):"],
    ["ប្រភព (ទាយពីឈ្មោះ):", "Source (guessed from the name):"],
    ["កាមេរ៉ាទូរស័ព្ទ", "Phone camera"],
    ["(ពីឯកសារ)", "(from the file)"],
    ["(ទាយ)", "(guess)"],
    ["គ្មានព័ត៌មានក្នុងឯកសារ", "No information in the file"],
    ["🧾 មើល metadata ទាំងអស់", "🧾 View all metadata"],
    ["អាន metadata មិនបាន (ឯកសារគ្មាន EXIF/XMP/IPTC)", "Cannot read metadata (the file has no EXIF/XMP/IPTC)"],
    ["រូបនេះគ្មាន GPS ក្នុងឯកសារ", "This photo has no GPS in the file"],
    // ---- phone number tracking card (as seen on screen) ----
    ["តាមដានលេខទូរស័ព្ទ (ដោយការយល់ព្រម)", "Track a phone number (with consent)"],
    ["លេខទូរស័ព្ទ (ឧ. 12345678)", "Phone number (e.g. 12345678)"],
    ["បង្កើតតំណសុំទីតាំង", "Create a location request link"],
    ["កម្ពុជា", "Cambodia"],
    ["ចិន", "China"],
    ["ប្រទេសតាមលេខកូដ៖", "Country by code:"],
    ["ប្រភព៖ តារាងលេខកូដក្នុងកម្មវិធី (មិនមែនទីតាំង ហើយលេខអាចនៅបរទេសបាន)", "Source: the app's country-code table (not a location, and the number may be abroad)"],
    ["ទម្រង់ត្រឹមត្រូវ៖", "Valid format:"],
    ["ពិនិត្យ", "Checked"],
    ["បានបង្កើត។ ចម្លងហើយផ្ញើទៅម្ចាស់លេខ (បង្ហាញតែលើកនេះ)។", "Created. Copy it and send it to the number's owner (shown only this once)."],
    ["បានយល់ព្រម", "Accepted"],
    ["ដល់បងបិទ", "until you stop it"],
    ["ឈប់ទទួលហើយ", "stopped receiving"],
    ["(ចុងក្រោយ", "(last"],
    ["ទូរស័ព្ទអាចបិទទំព័រ/អេក្រង់", "the phone may have closed the page/screen"],
    ["ទទួល", "received"],
    ["លេខផ្តល់បានតែប្រទេស ហើយមិនប្រាប់ទីតាំងទេ។ ទីតាំងពិតបានតែពេលម្ចាស់ទូរស័ព្ទបើកតំណ ហើយចុចយល់ព្រមដោយខ្លួនឯង។ ម្ចាស់ចុចយល់ព្រមម្តង ទីតាំងបន្តស្វ័យប្រវត្តិរហូតដល់ផុតកំណត់ ឬបងបញ្ឈប់ (ត្រូវទុកទំព័រនោះបើក)។ តំណបង្ហាញម្ខាងតែម្តង។", "A number only gives the country, never the location. The real location is available only when the phone's owner opens the link and agrees by themselves. After the owner agrees once, the location continues automatically until it expires or you stop it (the page must stay open). The link is shown only once."],
    // ---- device lamps ----
    ["បើក", "Open"], ["លាក់", "Hidden"],
  ];

  // Object names are shown as "khmer · english" by the page. In English only the English part is kept.
  const CLS = [["មនុស្ស", "person"], ["ឆ្មា", "cat"], ["ឆ្កែ", "dog"], ["បក្សី", "bird"], ["សេះ", "horse"], ["ចៀម", "sheep"], ["គោ", "cow"], ["ដំរី", "elephant"], ["ដប", "bottle"], ["ពែង", "cup"], ["កាំបិត", "knife"], ["កន្ត្រៃ", "scissors"], ["ទូរស័ព្ទ", "cell phone"], ["កុំព្យូទ័រ", "laptop"], ["ទូរទស្សន៍", "tv"], ["ចេក", "banana"], ["ផ្លែប៉ោម", "apple"], ["ក្រូច", "orange"], ["ឡាន", "car"], ["ម៉ូតូ", "motorcycle"], ["កង់", "bicycle"], ["ឡានដឹកទំនិញ", "truck"], ["ឡានក្រុង", "bus"], ["រុក្ខជាតិ", "potted plant"]];
  for (const [k, e] of CLS) P.push([k + " · " + e, e]);

  // Text made of pieces and numbers
  const R = [
    [/(\d+) នាទីមុន/g, "$1 min ago"],
    [/(\d+) ម៉ោងមុន/g, "$1 h ago"],
    [/បើក (\d+) នាទី/g, "open $1 min"],
    [/បិទ (?=\d)/g, "closed "],
    [/ដល់ (?=[\d٠-٩])/g, "until "],
    [/±(\d+) ម៉ែត្រ/g, "±$1 m"],
    [/ទីតាំង (?=\d)/g, "Location "],
    [/រូប (\d+)\/(\d+)/g, "Photo $1/$2"],
    [/រូប (\d+):/g, "Photo $1:"],
    [/ថតគ្រប់ (\d+) រូប/g, "All $1 photos taken"],
    [/(\d+) រូប · សរុប (\d+)/g, "$1 photos · total $2"],
    [/រូប (\d+) · សរុប (\d+)/g, "$1 photos · total $2"],
    [/សរុប (\d+)/g, "total $1"],
    [/មាន (\d+) ប្រអប់ដែលប្រហែលស្ទួន/g, "$1 likely duplicate boxes"],
    [/ស្កែន (\d+) រូប · មាន GPS (\d+)/g, "Scanned $1 photos · $2 with GPS"],
    [/(\d+) រូបមានភស្តុតាង/g, "$1 photos with evidence"],
    [/(\d+) រូបគ្មាន GPS/g, "$1 photos without GPS"],
    [/ទទួលរូប (\d+)/g, "Received $1 photos"],
    [/key (\d+)៖/g, "key $1:"],
    [/(\d+) រូប/g, "$1 photos"],
  ];

  // English text that the page shows in km mode -> Khmer (exact text, emoji/icons in front are kept)
  const EK = {
    "Camera": "កាមេរ៉ា", "360° Scan": "ស្កេន 360°", "Share": "ចែករំលែក", "Count": "រាប់", "Detect Objects": "ស្គាល់វត្ថុ",
    "GPS Location": "ទីតាំង GPS", "Show on Map": "បង្ហាញលើផែនទី", "Photo Info": "ព័ត៌មានរូប", "Open Camera": "បើកកាមេរ៉ា",
    "Take a photo & AI scan (360°)": "ថតរូប និងស្កេនដោយ AI (360°)", "Choose from Gallery": "ជ្រើសពីវិចិត្រសាលរូប",
    "Select photo & scan": "ជ្រើសរូប និងស្កេន", "Bulk Scan": "ស្កេនច្រើន", "Multi-Photo (360°)": "រូបច្រើន (360°)",
    "Object Counting": "រាប់វត្ថុ", "Detect and count objects from photo": "ស្គាល់ និងរាប់វត្ថុពីរូប",
    "Photo Location": "ទីតាំងរូប", "Get GPS location from photo": "យកទីតាំង GPS ពីរូប",
    "Settings": "ការកំណត់", "History": "ប្រវត្តិ", "Results": "លទ្ធផល", "Home": "ទំព័រដើម", "Confidence": "កម្រិតជឿជាក់",
    "Multi-photo": "រូបច្រើន", "360° shots": "ចំនួនរូប 360°", "Start": "ចាប់ផ្តើម", "Save": "រក្សាទុក", "Rescan": "ស្កេនម្តងទៀត",
    "Result": "លទ្ធផល", "Server URL": "អាសយដ្ឋាន server", "link": "តំណ", "Photo Origin Analysis": "ការវិភាគប្រភពរូបថត",
    "Close": "បិទ", "Back": "ថយក្រោយ", "Sign in": "ចូល", "Sign out": "ចាកចេញ", "Search": "ស្វែងរក", "Map": "ផែនទី",
    "Live": "ផ្ទាល់", "Send": "ផ្ញើ", "Cancel": "បោះបង់", "Delete": "លុប", "Copy": "ចម្លង", "Share link": "តំណចែករំលែក",
    "Photo Origin": "ប្រភពរូបថត", "Device": "ឧបករណ៍", "Devices": "ឧបករណ៍", "Location": "ទីតាំង", "Photo": "រូប",
    "Photos": "រូប", "Error": "កំហុស", "Loading…": "កំពុងផ្ទុក…", "Loading...": "កំពុងផ្ទុក...", "Done": "រួចរាល់",
    "Choose files": "ជ្រើសឯកសារ", "No file chosen": "មិនទាន់ជ្រើសឯកសារ", "Phone": "ទូរស័ព្ទ", "Time": "ម៉ោង", "Status": "ស្ថានភាព",
  };
  // text that stays as it is in every language
  const KEEP = new Set(["KHOEM-AI", "Vision · Count · Locate", "KI", "GPS", "OK", "SMS", "AI", "EXIF", "OpenStreetMap", "Google", "ISO", "f/", "+", "−", "×", "KB", "MB"]);
  const missEn = new Set();
  const LEADRE = /^[\s\p{Extended_Pictographic}\u200d\ufe0f]*/u;
  function trKm(s) {
    s = String(s);
    if (KMRE.test(s)) return s;
    const t = s.trim(); if (!t) return s;
    const lead = s.match(LEADRE)[0], trail = s.match(/\s*$/)[0], core = s.slice(lead.length).trim();
    if (EK[core]) return lead + EK[core] + trail;
    if (core && /[A-Za-z]{3,}/.test(core) && !KEEP.has(core) && !/@|https?:|localhost|\.com|\.js|\.html|^[\d\s.:,/·%±×+\-–—()A-Za-z]{0,2}$/.test(core)) missEn.add(core);
    return s;
  }

  const PS = P.slice().sort((a, b) => b[0].length - a[0].length);
  const missing = new Set();

  function tr(s, lang) {
    s = String(s);
    if (lang === "km") return trKm(s);
    if (!KMRE.test(s)) return s;
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], t = s.trim();
    if (E[t]) return lead + E[t] + trail;
    let o = t;
    for (const [re, to] of R) o = o.replace(re, to);
    if (KMRE.test(o)) for (const [k, v] of PS) if (o.includes(k)) o = o.split(k).join(v);
    if (KMRE.test(o) && E[o.trim()]) o = E[o.trim()];
    if (KMRE.test(o)) missing.add(t);
    return lead + o + trail;
  }

  const api = { tr, missing: () => [...missing], missingEn: () => [...missEn], E, P, R, EK };
  if (typeof document === "undefined") { root.__i18n = api; return; }
  if (root.__i18n && root.__i18n.get) return;

  const L = ["km","en","zh","fr","ja","vi","th","lo","my","ko"], NAME = {km:"ខ្មែរ",en:"EN",zh:"中文",fr:"Français",ja:"日本語",vi:"Tiếng Việt",th:"ไทย", lo:"ລາວ", my:"မြန်မာ", ko:"한국어"};
  const MORE = {"% = កម្រិតជឿជាក់របស់ ai មិនមែនភាពត្រឹមត្រូវដែលធានាទេ":{"en":"% = AI confidence, not guaranteed accuracy","zh":"% = AI 置信度，不代表绝对准确","fr":"% = confiance de l'IA, pas une précision garantie"},"% = ai confidence, not guaranteed accuracy":{"en":"% = AI confidence, not guaranteed accuracy","zh":"% = AI 置信度，不代表绝对准确","fr":"% = confiance de l'IA, pas une précision garantie"},"រូបច្រើន៖ វត្ថុដូចគ្នាក្នុងរូបជាន់គ្នាអាចរាប់ស្ទួន (មិនអាចពិនិត្យដោយស្វ័យប្រវត្តិ)":{"en":"Multiple photos: the same object in overlapping shots may be counted twice (cannot be checked automatically)","zh":"多张照片：同一物体在重叠照片中可能被重复计数（无法自动核实）","fr":"Plusieurs photos : un même objet sur des prises qui se chevauchent peut être compté deux fois (impossible à vérifier automatiquement)"},"multiple photos: the same object in overlapping shots may be counted twice (cannot be checked automatically)":{"en":"Multiple photos: the same object in overlapping shots may be counted twice (cannot be checked automatically)","zh":"多张照片：同一物体在重叠照片中可能被重复计数（无法自动核实）","fr":"Plusieurs photos : un même objet sur des prises qui se chevauchent peut être compté deux fois (impossible à vérifier automatiquement)"},"ki មិនទាន់មាន /scan":{"en":"KI doesn't have /scan yet","zh":"KI 尚无 /scan","fr":"KI n'a pas encore /scan"},"ki doesn't have /scan yet":{"en":"KI doesn't have /scan yet","zh":"KI 尚无 /scan","fr":"KI n'a pas encore /scan"},"rescan៖ ប្តូរ confidence ក្នុង settings រួចស្កេនម្តងទៀត · លទ្ធផលចាស់នៅរក្សា":{"en":"Rescan: change Confidence in Settings then scan again · old results are kept","zh":"重新扫描：在设置中更改置信度后再次扫描 · 旧结果会保留","fr":"Rescan : changez la confiance dans les paramètres puis rescannez · les anciens résultats sont conservés"},"rescan: change confidence in settings then scan again · old results are kept":{"en":"Rescan: change Confidence in Settings then scan again · old results are kept","zh":"重新扫描：在设置中更改置信度后再次扫描 · 旧结果会保留","fr":"Rescan : changez la confiance dans les paramètres puis rescannez · les anciens résultats sont conservés"},"· កំណត់ថេរ ដូចគ្នាគ្រប់ឧបករណ៍":{"en":"· fixed, same on every device","zh":"· 固定值，所有设备相同","fr":"· fixe, identique sur tous les appareils"},"· fixed, same on every device":{"en":"· fixed, same on every device","zh":"· 固定值，所有设备相同","fr":"· fixe, identique sur tous les appareils"},"គ្មានប្រវត្តិ":{"en":"No history","zh":"没有历史记录","fr":"Aucun historique"},"no history":{"en":"No history","zh":"没有历史记录","fr":"Aucun historique"},"គ្មានវត្ថុ":{"en":"No objects","zh":"没有物体","fr":"Aucun objet"},"no objects":{"en":"No objects","zh":"没有物体","fr":"Aucun objet"},"ឃើញទីតាំងបានតែពេល app បើកលើឧបករណ៍នោះ ហើយមានអ៊ីនធឺណិត។ ឧបករណ៍ដែលមិនអាចបើក app (កាមេរ៉ា ។ល។) ចុច":{"en":"Location is only visible while the app is open on that device and it has internet. For devices that can't open the app (cameras, etc.) tap","zh":"只有该设备打开应用并联网时才能看到位置。无法打开应用的设备（如摄像头等）请点击","fr":"La position n'est visible que lorsque l'appli est ouverte sur cet appareil et qu'il a internet. Pour les appareils qui ne peuvent pas ouvrir l'appli (caméras, etc.) appuyez sur"},"location is only visible while the app is open on that device and it has internet. for devices that can't open the app (cameras, etc.) tap":{"en":"Location is only visible while the app is open on that device and it has internet. For devices that can't open the app (cameras, etc.) tap","zh":"只有该设备打开应用并联网时才能看到位置。无法打开应用的设备（如摄像头等）请点击","fr":"La position n'est visible que lorsque l'appli est ouverte sur cet appareil et qu'il a internet. Pour les appareils qui ne peuvent pas ouvrir l'appli (caméras, etc.) appuyez sur"},"ចុះទាប = រកបានច្រើន (អាចលើស) · ឡើងខ្ពស់ = តឹង (អាចខ្វះ)":{"en":"Lower = finds more (may over-count) · Higher = stricter (may miss some)","zh":"调低 = 找到更多（可能多计）· 调高 = 更严格（可能漏计）","fr":"Plus bas = trouve plus (peut sur-compter) · Plus haut = plus strict (peut en manquer)"},"lower = finds more (may over-count) · higher = stricter (may miss some)":{"en":"Lower = finds more (may over-count) · Higher = stricter (may miss some)","zh":"调低 = 找到更多（可能多计）· 调高 = 更严格（可能漏计）","fr":"Plus bas = trouve plus (peut sur-compter) · Plus haut = plus strict (peut en manquer)"},"ឈ្មោះវត្ថុ (ឧ. សរសៃដែក)":{"en":"Object name (e.g. rebar)","zh":"物体名称（例如：钢筋）","fr":"Nom de l'objet (ex. fer à béton)"},"object name (e.g. rebar)":{"en":"Object name (e.g. rebar)","zh":"物体名称（例如：钢筋）","fr":"Nom de l'objet (ex. fer à béton)"},"ដកប្រអប់ដែលប្រហែលស្ទួន (iou &gt; 0.6)":{"en":"Remove likely duplicate boxes (IoU &gt; 0.6)","zh":"去除可能重复的框（IoU &gt; 0.6）","fr":"Retirer les boîtes probablement en double (IoU &gt; 0.6)"},"remove likely duplicate boxes (iou &gt; 0.6)":{"en":"Remove likely duplicate boxes (IoU &gt; 0.6)","zh":"去除可能重复的框（IoU &gt; 0.6）","fr":"Retirer les boîtes probablement en double (IoU &gt; 0.6)"},"ដើម្បីបាន key សម្រាប់ផ្ញើទីតាំងដោយ http។":{"en":"to get a key for sending location via HTTP.","zh":"获取通过 HTTP 发送位置所需的密钥。","fr":"pour obtenir une clé permettant d'envoyer la position par HTTP."},"to get a key for sending location via http.":{"en":"to get a key for sending location via HTTP.","zh":"获取通过 HTTP 发送位置所需的密钥。","fr":"pour obtenir une clé permettant d'envoyer la position par HTTP."},"ដែលចង់រាប់ (ឧ. សរសៃដែក ១) → app រកវត្ថុដូចគ្នាទាំងអស់ · ២) ចុចលើវង់ = លុប · ចុចកន្លែងទទេ = បន្ថែម":{"en":"you want to count (e.g. 1 rebar) → the app finds all look-alikes · 2) tap a circle = delete · tap empty space = add","zh":"想要计数的物体（例如1根钢筋）→ 应用会找出所有相似物 · 2) 点击圆圈 = 删除 · 点击空白处 = 添加","fr":"à compter (ex. 1 fer à béton) → l'appli trouve tous les objets similaires · 2) touchez un cercle = supprimer · touchez un espace vide = ajouter"},"you want to count (e.g. 1 rebar) → the app finds all look-alikes · 2) tap a circle = delete · tap empty space = add":{"en":"you want to count (e.g. 1 rebar) → the app finds all look-alikes · 2) tap a circle = delete · tap empty space = add","zh":"想要计数的物体（例如1根钢筋）→ 应用会找出所有相似物 · 2) 点击圆圈 = 删除 · 点击空白处 = 添加","fr":"à compter (ex. 1 fer à béton) → l'appli trouve tous les objets similaires · 2) touchez un cercle = supprimer · touchez un espace vide = ajouter"},"ថតរូប ឬជ្រើសរូបដើម្បីចាប់ផ្តើម":{"en":"Take or choose a photo to start","zh":"拍照或选择照片开始","fr":"Prenez ou choisissez une photo pour commencer","ja":"写真を撮るか選んで開始","vi":"Chụp hoặc chọn ảnh để bắt đầu","th":"ถ่ายหรือเลือกรูปเพื่อเริ่ม"},"take or choose a photo to start":{"en":"Take or choose a photo to start","zh":"拍照或选择照片开始","fr":"Prenez ou choisissez une photo pour commencer","ja":"写真を撮るか選んで開始","vi":"Chụp hoặc chọn ảnh để bắt đầu","th":"ถ่ายหรือเลือกรูปเพื่อเริ่ม"},"បន្ថែមដោយដៃ (ឧ. ដើមឈើ)":{"en":"Add manually (e.g. tree)","zh":"手动添加（例如：树）","fr":"Ajouter manuellement (ex. arbre)"},"add manually (e.g. tree)":{"en":"Add manually (e.g. tree)","zh":"手动添加（例如：树）","fr":"Ajouter manuellement (ex. arbre)"},"បន្ថែមទៅលទ្ធផល":{"en":"Add to results","zh":"添加到结果","fr":"Ajouter aux résultats"},"add to results":{"en":"Add to results","zh":"添加到结果","fr":"Ajouter aux résultats"},"ពណ៌":{"en":"Color","zh":"颜色","fr":"Couleur"},"color":{"en":"Color","zh":"颜色","fr":"Couleur"},"ភាពស្រដៀង":{"en":"Similarity","zh":"相似度","fr":"Similarité"},"similarity":{"en":"Similarity","zh":"相似度","fr":"Similarité"},"មិនទាន់មានលទ្ធផល":{"en":"No results yet","zh":"尚无结果","fr":"Pas encore de résultats"},"no results yet":{"en":"No results yet","zh":"尚无结果","fr":"Pas encore de résultats"},"រាប់វត្ថុអ្វីក៏បាន":{"en":"Count any object","zh":"计数任意物体","fr":"Compter n'importe quel objet"},"count any object":{"en":"Count any object","zh":"计数任意物体","fr":"Compter n'importe quel objet"},"រាប់អ្វីក៏បាន":{"en":"Count anything","zh":"计数任何东西","fr":"Tout compter"},"count anything":{"en":"Count anything","zh":"计数任何东西","fr":"Tout compter"},"រូបរាង":{"en":"Shape","zh":"形状","fr":"Forme"},"shape":{"en":"Shape","zh":"形状","fr":"Forme"},"សម្អាត":{"en":"Clear","zh":"清除","fr":"Effacer"},"clear":{"en":"Clear","zh":"清除","fr":"Effacer"},"ស្វែងរកតាមរូបរាង/ពណ៌ ដូច្នេះដំណើរការលើវត្ថុអ្វីក៏បាន ដោយគ្មានម៉ូដែល · វត្ថុដែលវិលខុសគ្នាខ្លាំង ឬមានស្រមោលខ្លាំង អាចខ្វះ → ចុចបន្ថែមដោយដៃ ។ ត្រូវតែពិនិត្យលទ្ធផលជាមួយភ្នែក ។":{"en":"Searches by shape/color so it works on any object with no model · objects rotated very differently or with strong shadows may be missed → tap to add manually. Always check the result with your own eyes.","zh":"按形状/颜色搜索，因此无需模型即可适用于任何物体 · 旋转角度差异很大或阴影很重的物体可能被漏掉 → 点击手动添加。请务必用肉眼核对结果。","fr":"Recherche par forme/couleur, donc fonctionne sur n'importe quel objet sans modèle · les objets très tournés ou à l'ombre marquée peuvent être manqués → touchez pour ajouter manuellement. Vérifiez toujours le résultat à l'œil."},"searches by shape/color so it works on any object with no model · objects rotated very differently or with strong shadows may be missed → tap to add manually. always check the result with your own eyes.":{"en":"Searches by shape/color so it works on any object with no model · objects rotated very differently or with strong shadows may be missed → tap to add manually. Always check the result with your own eyes.","zh":"按形状/颜色搜索，因此无需模型即可适用于任何物体 · 旋转角度差异很大或阴影很重的物体可能被漏掉 → 点击手动添加。请务必用肉眼核对结果。","fr":"Recherche par forme/couleur, donc fonctionne sur n'importe quel objet sans modèle · les objets très tournés ou à l'ombre marquée peuvent être manqués → touchez pour ajouter manuellement. Vérifiez toujours le résultat à l'œil."},"អ្នកទទួលត្រូវចុច \"យល់ព្រម\" ជាមុន ទើបឃើញទីតាំង។ 24/7 បន្តរហូតដល់ចុច \"បិទ\"។ ទីតាំងផ្ញើបានតែពេល app នេះបើក។":{"en":"The recipient must tap \"Accept\" first to see your location. 24/7 continues until they tap \"Stop\". Location is sent only while this app is open.","zh":"接收方必须先点击“同意”才能看到位置。24/7 持续到点击“停止”。仅在本应用打开时发送位置。","fr":"Le destinataire doit d'abord appuyer sur \"Accepter\" pour voir la position. 24/7 continue jusqu'à ce qu'il appuie sur \"Arrêter\". La position n'est envoyée que lorsque cette app est ouverte.","ja":"受信者が先に「同意」をタップすると位置が見えるようになります。24/7 は「停止」をタップするまで続きます。位置はこのアプリが開いている間のみ送信されます。","vi":"Người nhận phải nhấn \"Đồng ý\" trước thì mới thấy vị trí của bạn. 24/7 tiếp tục cho đến khi họ nhấn \"Dừng\". Vị trí chỉ được gửi khi ứng dụng này đang mở.","th":"ผู้รับต้องแตะ \"ยอมรับ\" ก่อนจึงจะเห็นตำแหน่งของคุณ 24/7 จะดำเนินต่อไปจนกว่าจะแตะ \"หยุด\" ระบบจะส่งตำแหน่งเฉพาะเมื่อแอปนี้เปิดอยู่"},"the recipient must tap \"accept\" first to see your location. 24/7 continues until they tap \"stop\". location is sent only while this app is open.":{"en":"The recipient must tap \"Accept\" first to see your location. 24/7 continues until they tap \"Stop\". Location is sent only while this app is open.","zh":"接收方必须先点击“同意”才能看到位置。24/7 持续到点击“停止”。仅在本应用打开时发送位置。","fr":"Le destinataire doit d'abord appuyer sur \"Accepter\" pour voir la position. 24/7 continue jusqu'à ce qu'il appuie sur \"Arrêter\". La position n'est envoyée que lorsque cette app est ouverte.","ja":"受信者が先に「同意」をタップすると位置が見えるようになります。24/7 は「停止」をタップするまで続きます。位置はこのアプリが開いている間のみ送信されます。","vi":"Người nhận phải nhấn \"Đồng ý\" trước thì mới thấy vị trí của bạn. 24/7 tiếp tục cho đến khi họ nhấn \"Dừng\". Vị trí chỉ được gửi khi ứng dụng này đang mở.","th":"ผู้รับต้องแตะ \"ยอมรับ\" ก่อนจึงจะเห็นตำแหน่งของคุณ 24/7 จะดำเนินต่อไปจนกว่าจะแตะ \"หยุด\" ระบบจะส่งตำแหน่งเฉพาะเมื่อแอปนี้เปิดอยู่"},"១) អូសគូសប្រអប់ជុំវិញវត្ថុ":{"en":"1) Draw a box around the object","zh":"1）在物体周围画框","fr":"1) Dessinez un cadre autour de l'objet"},"1) draw a box around the object":{"en":"1) Draw a box around the object","zh":"1）在物体周围画框","fr":"1) Dessinez un cadre autour de l'objet"},"count":{"km":"រាប់","zh":"计数","fr":"Compter","ja":"カウント","vi":"Đếm","th":"นับ"},"detect objects":{"km":"រកវត្ថុ","zh":"检测物体","fr":"Détecter objets","ja":"物体検出","vi":"Phát hiện vật thể","th":"ตรวจจับวัตถุ"},"gps location":{"km":"ទីតាំង GPS","zh":"GPS 位置","fr":"Position GPS","ja":"GPS 位置","vi":"Vị trí GPS","th":"ตำแหน่ง GPS"},"show on map":{"km":"មើលលើផែនទី","zh":"在地图上显示","fr":"Voir sur la carte","ja":"地図で表示","vi":"Xem trên bản đồ","th":"แสดงบนแผนที่"},"photo info":{"km":"ព័ត៌មានរូបភាព","zh":"照片信息","fr":"Infos photo","ja":"写真情報","vi":"Thông tin ảnh","th":"ข้อมูลรูป"},"open camera":{"km":"បើកកាមេរ៉ា","zh":"打开相机","fr":"Ouvrir la caméra","ja":"カメラを開く","vi":"Mở máy ảnh","th":"เปิดกล้อง"},"take a photo & ai scan (360°)":{"km":"ថតរូប និងស្កេន AI (360°)","zh":"拍照并 AI 扫描（360°）","fr":"Prendre une photo et scan IA (360°)","ja":"撮影して AI スキャン（360°）","vi":"Chụp ảnh và quét AI (360°)","th":"ถ่ายรูปและสแกนด้วย AI (360°)"},"choose from gallery":{"km":"ជ្រើសរូបពីវិចិត្រសាល","zh":"从相册选择","fr":"Choisir dans la galerie","ja":"ギャラリーから選択","vi":"Chọn từ thư viện","th":"เลือกจากแกลเลอรี"},"select photo & scan":{"km":"ជ្រើសរូប រួចស្កេន","zh":"选择照片并扫描","fr":"Choisir une photo et scanner","ja":"写真を選んでスキャン","vi":"Chọn ảnh và quét","th":"เลือกรูปและสแกน"},"bulk scan":{"km":"ស្កេនច្រើនរូប","zh":"批量扫描","fr":"Scan groupé","ja":"一括スキャン","vi":"Quét hàng loạt","th":"สแกนหลายรูป"},"multi-photo (360°)":{"km":"ច្រើនរូប (360°)","zh":"多张照片（360°）","fr":"Multi-photos (360°)","ja":"複数写真（360°）","vi":"Nhiều ảnh (360°)","th":"หลายรูป (360°)"},"object counting":{"km":"ការរាប់វត្ថុ","zh":"物体计数","fr":"Comptage d'objets","ja":"物体カウント","vi":"Đếm vật thể","th":"นับวัตถุ"},"detect and count objects from photo":{"km":"រកនិងរាប់វត្ថុពីរូបភាព","zh":"从照片检测并计数物体","fr":"Détecter et compter les objets depuis la photo","ja":"写真から物体を検出してカウント","vi":"Phát hiện và đếm vật thể từ ảnh","th":"ตรวจจับและนับวัตถุจากรูป"},"photo location":{"km":"ទីតាំងរូបភាព","zh":"照片位置","fr":"Position de la photo","ja":"写真の位置","vi":"Vị trí ảnh","th":"ตำแหน่งรูป"},"get gps location from photo":{"km":"យកទីតាំង GPS ពីរូបភាព","zh":"从照片获取 GPS 位置","fr":"Obtenir la position GPS depuis la photo","ja":"写真から GPS 位置を取得","vi":"Lấy vị trí GPS từ ảnh","th":"ดึงตำแหน่ง GPS จากรูป"},"360° scan":{"km":"ស្កេន 360°","en":"360° Scan","zh":"360° 扫描","fr":"Scan 360°","ja":"360° スキャン","vi":"Quét 360°","th":"สแกน 360°"},"start":{"zh":"开始","fr":"Démarrer","ja":"開始","vi":"Bắt đầu","th":"เริ่ม"},"បញ្ចប់":{"en":"Finish","zh":"完成","fr":"Terminer","ja":"完了","vi":"Hoàn tất","th":"เสร็จสิ้น"},"finish":{"en":"Finish","zh":"完成","fr":"Terminer","ja":"完了","vi":"Hoàn tất","th":"เสร็จสิ้น"},"បង្វិលខ្លួនជុំវិញ ថតរូបម្តងមួយៗ ។ រូបជាន់គ្នាអាចធ្វើឱ្យរាប់ស្ទួន ដូច្នេះកែលេខ +/− ក្រោយ ។":{"en":"Turn around and take one photo at a time. Overlapping photos may double-count, so adjust with +/− afterwards.","zh":"原地旋转，逐张拍照。照片重叠可能重复计数，之后请用 +/− 修正。","fr":"Tournez sur vous-même et prenez les photos une par une. Les photos qui se chevauchent peuvent compter en double, ajustez ensuite avec +/−.","ja":"その場で回りながら、写真を1枚ずつ撮影してください。写真が重なると二重にカウントされることがあるので、後で +/− で調整してください。","vi":"Xoay người tại chỗ và chụp từng ảnh một. Ảnh chồng lấn có thể bị đếm trùng, hãy chỉnh bằng +/− sau đó.","th":"หมุนตัวรอบและถ่ายทีละรูป รูปที่ซ้อนกันอาจนับซ้ำ ให้ปรับด้วย +/− ภายหลัง"},"turn around and take one photo at a time. overlapping photos may double-count, so adjust with +/− afterwards.":{"en":"Turn around and take one photo at a time. Overlapping photos may double-count, so adjust with +/− afterwards.","zh":"原地旋转，逐张拍照。照片重叠可能重复计数，之后请用 +/− 修正。","fr":"Tournez sur vous-même et prenez les photos une par une. Les photos qui se chevauchent peuvent compter en double, ajustez ensuite avec +/−.","ja":"その場で回りながら、写真を1枚ずつ撮影してください。写真が重なると二重にカウントされることがあるので、後で +/− で調整してください。","vi":"Xoay người tại chỗ và chụp từng ảnh một. Ảnh chồng lấn có thể bị đếm trùng, hãy chỉnh bằng +/− sau đó.","th":"หมุนตัวรอบและถ่ายทีละรูป รูปที่ซ้อนกันอาจนับซ้ำ ให้ปรับด้วย +/− ภายหลัง"},"ផ្ញើទីតាំងឧបករណ៍ទៅ ki":{"en":"Send device location to KI","zh":"向 KI 发送设备位置","fr":"Envoyer la position de l'appareil à KI","ja":"デバイスの位置を KI に送信","vi":"Gửi vị trí thiết bị tới KI","th":"ส่งตำแหน่งอุปกรณ์ไปยัง KI"},"send device location to ki":{"en":"Send device location to KI","zh":"向 KI 发送设备位置","fr":"Envoyer la position de l'appareil à KI","ja":"デバイスの位置を KI に送信","vi":"Gửi vị trí thiết bị tới KI","th":"ส่งตำแหน่งอุปกรณ์ไปยัง KI"},"ប៊ូតុងខាងលើផ្ញើម្តងពេលចុច ។":{"en":"The button above sends once per tap.","zh":"上方按钮每次点击发送一次。","fr":"Le bouton ci-dessus envoie une fois par appui.","ja":"上のボタンはタップごとに1回送信します。","vi":"Nút phía trên gửi một lần mỗi lần nhấn.","th":"ปุ่มด้านบนส่งหนึ่งครั้งต่อการแตะ"},"the button above sends once per tap.":{"en":"The button above sends once per tap.","zh":"上方按钮每次点击发送一次。","fr":"Le bouton ci-dessus envoie une fois par appui.","ja":"上のボタンはタップごとに1回送信します。","vi":"Nút phía trên gửi một lần mỗi lần nhấn.","th":"ปุ่มด้านบนส่งหนึ่งครั้งต่อการแตะ"},"នាទី":{"en":"min","zh":"分钟","fr":"min","ja":"分","vi":"phút","th":"นาที"},"min":{"en":"min","zh":"分钟","fr":"min","ja":"分","vi":"phút","th":"นาที"},"ចាប់ផ្តើមផ្ញើស្វ័យប្រវត្តិ":{"en":"Start auto-send","zh":"开始自动发送","fr":"Démarrer l'envoi auto","ja":"自動送信を開始","vi":"Bắt đầu gửi tự động","th":"เริ่มส่งอัตโนมัติ"},"start auto-send":{"en":"Start auto-send","zh":"开始自动发送","fr":"Démarrer l'envoi auto","ja":"自動送信を開始","vi":"Bắt đầu gửi tự động","th":"เริ่มส่งอัตโนมัติ"},"ដំណើរការតែពេលទំព័រនេះបើក និងអេក្រង់ភ្លឺ ។ ត្រូវចុចចាប់ផ្តើមដោយខ្លួនឯងរាល់ពេល ។ ឈប់ដោយស្វ័យប្រវត្តិបើបរាជ័យ 3 ដងជាប់គ្នា ។":{"en":"Works only while this page is open and the screen is on. Tap start yourself each time. Stops automatically after 3 failures in a row.","zh":"仅在本页面打开且屏幕亮起时工作。每次都需手动点击开始。连续失败 3 次自动停止。","fr":"Fonctionne seulement quand cette page est ouverte et l'écran allumé. Appuyez sur démarrer vous-même à chaque fois. Arrêt automatique après 3 échecs de suite.","ja":"このページが開いていて画面が点灯している間のみ動作します。毎回自分で開始をタップしてください。3回連続で失敗すると自動停止します。","vi":"Chỉ hoạt động khi trang này đang mở và màn hình bật. Hãy tự nhấn bắt đầu mỗi lần. Tự động dừng sau 3 lần thất bại liên tiếp.","th":"ทำงานเฉพาะเมื่อหน้านี้เปิดอยู่และหน้าจอสว่าง ต้องแตะเริ่มด้วยตัวเองทุกครั้ง หยุดอัตโนมัติหลังล้มเหลว 3 ครั้งติด"},"works only while this page is open and the screen is on. tap start yourself each time. stops automatically after 3 failures in a row.":{"en":"Works only while this page is open and the screen is on. Tap start yourself each time. Stops automatically after 3 failures in a row.","zh":"仅在本页面打开且屏幕亮起时工作。每次都需手动点击开始。连续失败 3 次自动停止。","fr":"Fonctionne seulement quand cette page est ouverte et l'écran allumé. Appuyez sur démarrer vous-même à chaque fois. Arrêt automatique après 3 échecs de suite.","ja":"このページが開いていて画面が点灯している間のみ動作します。毎回自分で開始をタップしてください。3回連続で失敗すると自動停止します。","vi":"Chỉ hoạt động khi trang này đang mở và màn hình bật. Hãy tự nhấn bắt đầu mỗi lần. Tự động dừng sau 3 lần thất bại liên tiếp.","th":"ทำงานเฉพาะเมื่อหน้านี้เปิดอยู่และหน้าจอสว่าง ต้องแตะเริ่มด้วยตัวเองทุกครั้ง หยุดอัตโนมัติหลังล้มเหลว 3 ครั้งติด"},"ផែនទី":{"en":"Map","zh":"地图","fr":"Carte","ja":"地図","vi":"Bản đồ","th":"แผนที่"},"map":{"en":"Map","zh":"地图","fr":"Carte","ja":"地図","vi":"Bản đồ","th":"แผนที่"},"ផ្ទាល់":{"en":"Live","zh":"实时","fr":"Direct","ja":"ライブ","vi":"Trực tiếp","th":"สด"},"live":{"en":"Live","zh":"实时","fr":"Direct","ja":"ライブ","vi":"Trực tiếp","th":"สด"},"ឈ្មោះទីកន្លែង":{"en":"Place name","zh":"地点名称","fr":"Nom du lieu","ja":"地名","vi":"Tên địa điểm","th":"ชื่อสถานที่"},"place name":{"en":"Place name","zh":"地点名称","fr":"Nom du lieu","ja":"地名","vi":"Tên địa điểm","th":"ชื่อสถานที่"},"ទីតាំងឧបករណ៍":{"en":"Device location","zh":"设备位置","fr":"Position de l'appareil","ja":"デバイスの位置","vi":"Vị trí thiết bị","th":"ตำแหน่งอุปกรณ์"},"device location":{"en":"Device location","zh":"设备位置","fr":"Position de l'appareil","ja":"デバイスの位置","vi":"Vị trí thiết bị","th":"ตำแหน่งอุปกรณ์"},"វាយដោយដៃ":{"en":"Enter manually","zh":"手动输入","fr":"Saisie manuelle","ja":"手動入力","vi":"Nhập thủ công","th":"ป้อนด้วยตนเอง"},"enter manually":{"en":"Enter manually","zh":"手动输入","fr":"Saisie manuelle","ja":"手動入力","vi":"Nhập thủ công","th":"ป้อนด้วยตนเอง"},"gps ក្នុងរូប = កន្លែងដែលថតរូប មិនមែនទីតាំងពិតរបស់វត្ថុនីមួយៗ ។ android/chrome ច្រើនតែលុប gps ពីរូបដែលជ្រើស ឬថតតាម browser ។ ទីតាំងឧបករណ៍/ដោយដៃមិនមែនជា gps របស់រូបទេ ។ ផែនទី និងឈ្មោះទីកន្លែងផ្ញើកូអរដោនេទៅ openstreetmap តែពេលអ្នកចុច ។":{"en":"Photo GPS = where the photo was taken, not the true position of each object. Android/Chrome often strips GPS from chosen or browser-taken photos. Device/manual location is not the photo's GPS. Map and place name send coordinates to OpenStreetMap only when you tap.","zh":"照片 GPS = 拍摄地点，并非每个物体的真实位置。Android/Chrome 常会删除所选或浏览器拍摄照片的 GPS。设备/手动位置不是照片的 GPS。地图和地点名称仅在点击时才向 OpenStreetMap 发送坐标。","fr":"Le GPS de la photo = l'endroit où la photo a été prise, pas la position réelle de chaque objet. Android/Chrome supprime souvent le GPS des photos choisies ou prises via le navigateur. La position appareil/manuelle n'est pas le GPS de la photo. Carte et nom du lieu n'envoient les coordonnées à OpenStreetMap que lorsque vous appuyez.","ja":"写真の GPS = 写真を撮影した場所であり、各物体の実際の位置ではありません。Android/Chrome では、選択した写真やブラウザで撮影した写真から GPS が削除されることがよくあります。デバイス/手動の位置は写真の GPS ではありません。地図と地名は、タップしたときのみ座標を OpenStreetMap に送信します。","vi":"GPS của ảnh = nơi chụp ảnh, không phải vị trí thật của từng vật thể. Android/Chrome thường xóa GPS khỏi ảnh đã chọn hoặc chụp bằng trình duyệt. Vị trí thiết bị/nhập tay không phải GPS của ảnh. Bản đồ và tên địa điểm chỉ gửi tọa độ tới OpenStreetMap khi bạn nhấn.","th":"GPS ของรูป = สถานที่ที่ถ่ายรูป ไม่ใช่ตำแหน่งจริงของแต่ละวัตถุ Android/Chrome มักลบ GPS ออกจากรูปที่เลือกหรือถ่ายผ่านเบราว์เซอร์ ตำแหน่งอุปกรณ์/ที่ป้อนเองไม่ใช่ GPS ของรูป แผนที่และชื่อสถานที่จะส่งพิกัดไปยัง OpenStreetMap เฉพาะเมื่อคุณแตะ"},"photo gps = where the photo was taken, not the true position of each object. android/chrome often strips gps from chosen or browser-taken photos. device/manual location is not the photo's gps. map and place name send coordinates to openstreetmap only when you tap.":{"en":"Photo GPS = where the photo was taken, not the true position of each object. Android/Chrome often strips GPS from chosen or browser-taken photos. Device/manual location is not the photo's GPS. Map and place name send coordinates to OpenStreetMap only when you tap.","zh":"照片 GPS = 拍摄地点，并非每个物体的真实位置。Android/Chrome 常会删除所选或浏览器拍摄照片的 GPS。设备/手动位置不是照片的 GPS。地图和地点名称仅在点击时才向 OpenStreetMap 发送坐标。","fr":"Le GPS de la photo = l'endroit où la photo a été prise, pas la position réelle de chaque objet. Android/Chrome supprime souvent le GPS des photos choisies ou prises via le navigateur. La position appareil/manuelle n'est pas le GPS de la photo. Carte et nom du lieu n'envoient les coordonnées à OpenStreetMap que lorsque vous appuyez.","ja":"写真の GPS = 写真を撮影した場所であり、各物体の実際の位置ではありません。Android/Chrome では、選択した写真やブラウザで撮影した写真から GPS が削除されることがよくあります。デバイス/手動の位置は写真の GPS ではありません。地図と地名は、タップしたときのみ座標を OpenStreetMap に送信します。","vi":"GPS của ảnh = nơi chụp ảnh, không phải vị trí thật của từng vật thể. Android/Chrome thường xóa GPS khỏi ảnh đã chọn hoặc chụp bằng trình duyệt. Vị trí thiết bị/nhập tay không phải GPS của ảnh. Bản đồ và tên địa điểm chỉ gửi tọa độ tới OpenStreetMap khi bạn nhấn.","th":"GPS ของรูป = สถานที่ที่ถ่ายรูป ไม่ใช่ตำแหน่งจริงของแต่ละวัตถุ Android/Chrome มักลบ GPS ออกจากรูปที่เลือกหรือถ่ายผ่านเบราว์เซอร์ ตำแหน่งอุปกรณ์/ที่ป้อนเองไม่ใช่ GPS ของรูป แผนที่และชื่อสถานที่จะส่งพิกัดไปยัง OpenStreetMap เฉพาะเมื่อคุณแตะ"},"ស្វែងរក (ពេលវេលា / ប្រភេទ)":{"en":"Search (time / type)","zh":"搜索（时间 / 类型）","fr":"Rechercher (heure / type)","ja":"検索（時間 / 種類）","vi":"Tìm kiếm (thời gian / loại)","th":"ค้นหา (เวลา / ประเภท)"},"search (time / type)":{"en":"Search (time / type)","zh":"搜索（时间 / 类型）","fr":"Rechercher (heure / type)","ja":"検索（時間 / 種類）","vi":"Tìm kiếm (thời gian / loại)","th":"ค้นหา (เวลา / ประเภท)"},"confidence":{"zh":"置信度","fr":"Confiance","ja":"信頼度","vi":"Độ tin cậy","th":"ความมั่นใจ"},"កំណត់ថេរ ដូចគ្នាគ្រប់ឧបករណ៍":{"en":"Fixed, same on all devices","zh":"固定，所有设备相同","fr":"Fixe, identique sur tous les appareils","ja":"固定。全デバイス共通","vi":"Cố định, giống nhau trên mọi thiết bị","th":"คงที่ เหมือนกันทุกอุปกรณ์"},"fixed, same on all devices":{"en":"Fixed, same on all devices","zh":"固定，所有设备相同","fr":"Fixe, identique sur tous les appareils","ja":"固定。全デバイス共通","vi":"Cố định, giống nhau trên mọi thiết bị","th":"คงที่ เหมือนกันทุกอุปกรณ์"},"multi-photo":{"zh":"多张照片","fr":"Multi-photos","ja":"複数写真","vi":"Nhiều ảnh","th":"หลายรูป"},"បូក (sum)":{"en":"Sum","zh":"求和 (sum)","fr":"Somme (sum)","ja":"合計 (sum)","vi":"Tổng (sum)","th":"รวม (sum)"},"sum":{"en":"Sum","zh":"求和 (sum)","fr":"Somme (sum)","ja":"合計 (sum)","vi":"Tổng (sum)","th":"รวม (sum)"},"ធំបំផុតក្នុងរូបមួយ (max)":{"en":"Max in one photo","zh":"单张最多 (max)","fr":"Max sur une photo (max)","ja":"1枚での最大 (max)","vi":"Tối đa trong một ảnh (max)","th":"สูงสุดในหนึ่งรูป (max)"},"max in one photo":{"en":"Max in one photo","zh":"单张最多 (max)","fr":"Max sur une photo (max)","ja":"1枚での最大 (max)","vi":"Tối đa trong một ảnh (max)","th":"สูงสุดในหนึ่งรูป (max)"},"360° shots":{"zh":"360° 张数","fr":"Vues 360°","ja":"360° 枚数","vi":"Số ảnh 360°","th":"จำนวนรูป 360°"},"ដកប្រអប់ដែលប្រហែលស្ទួន (iou > 0.6)":{"en":"Remove likely duplicate boxes (IoU > 0.6)","zh":"移除可能重复的框 (IoU > 0.6)","fr":"Supprimer les boîtes probablement dupliquées (IoU > 0,6)","ja":"重複の可能性が高いボックスを除去 (IoU > 0.6)","vi":"Xóa các khung có thể trùng lặp (IoU > 0.6)","th":"ลบกรอบที่น่าจะซ้ำ (IoU > 0.6)"},"remove likely duplicate boxes (iou > 0.6)":{"en":"Remove likely duplicate boxes (IoU > 0.6)","zh":"移除可能重复的框 (IoU > 0.6)","fr":"Supprimer les boîtes probablement dupliquées (IoU > 0,6)","ja":"重複の可能性が高いボックスを除去 (IoU > 0.6)","vi":"Xóa các khung có thể trùng lặp (IoU > 0.6)","th":"ลบกรอบที่น่าจะซ้ำ (IoU > 0.6)"},"រក្សា/នាំចេញ gps (បិទជាលំនាំដើម)":{"en":"Keep/export GPS (off by default)","zh":"保留/导出 GPS（默认关闭）","fr":"Conserver/exporter le GPS (désactivé par défaut)","ja":"GPS を保持/エクスポート（デフォルトはオフ）","vi":"Giữ/xuất GPS (mặc định tắt)","th":"เก็บ/ส่งออก GPS (ปิดไว้เป็นค่าเริ่มต้น)"},"keep/export gps (off by default)":{"en":"Keep/export GPS (off by default)","zh":"保留/导出 GPS（默认关闭）","fr":"Conserver/exporter le GPS (désactivé par défaut)","ja":"GPS を保持/エクスポート（デフォルトはオフ）","vi":"Giữ/xuất GPS (mặc định tắt)","th":"เก็บ/ส่งออก GPS (ปิดไว้เป็นค่าเริ่มต้น)"},"រូបដើមមិនត្រូវបានកែទេ · វិភាគលើច្បាប់ចម្លងក្នុង memory ។":{"en":"Original photo is not modified · analysis runs on an in-memory copy.","zh":"原始照片不会被修改 · 分析在内存副本上进行。","fr":"La photo originale n'est pas modifiée · l'analyse s'exécute sur une copie en mémoire.","ja":"元の写真は変更されません · 分析はメモリ上のコピーで行われます。","vi":"Ảnh gốc không bị chỉnh sửa · phân tích chạy trên bản sao trong bộ nhớ.","th":"ไม่แก้ไขรูปต้นฉบับ · วิเคราะห์บนสำเนาในหน่วยความจำ"},"original photo is not modified · analysis runs on an in-memory copy.":{"en":"Original photo is not modified · analysis runs on an in-memory copy.","zh":"原始照片不会被修改 · 分析在内存副本上进行。","fr":"La photo originale n'est pas modifiée · l'analyse s'exécute sur une copie en mémoire.","ja":"元の写真は変更されません · 分析はメモリ上のコピーで行われます。","vi":"Ảnh gốc không bị chỉnh sửa · phân tích chạy trên bản sao trong bộ nhớ.","th":"ไม่แก้ไขรูปต้นฉบับ · วิเคราะห์บนสำเนาในหน่วยความจำ"},"លុបប្រវត្តិ":{"en":"Clear history","zh":"清除历史","fr":"Effacer l'historique","ja":"履歴を消去","vi":"Xóa lịch sử","th":"ล้างประวัติ"},"clear history":{"en":"Clear history","zh":"清除历史","fr":"Effacer l'historique","ja":"履歴を消去","vi":"Xóa lịch sử","th":"ล้างประวัติ"},"លុបប្រវត្តិទាំងអស់?":{"en":"Clear all history?","zh":"清除全部历史？","fr":"Effacer tout l'historique ?","ja":"すべての履歴を消去しますか？","vi":"Xóa toàn bộ lịch sử?","th":"ล้างประวัติทั้งหมดหรือไม่?"},"clear all history?":{"en":"Clear all history?","zh":"清除全部历史？","fr":"Effacer tout l'historique ?","ja":"すべての履歴を消去しますか？","vi":"Xóa toàn bộ lịch sử?","th":"ล้างประวัติทั้งหมดหรือไม่?"},"លុបធាតុនេះ?":{"en":"Delete this item?","zh":"删除此项？","fr":"Supprimer cet élément ?","ja":"この項目を削除しますか？","vi":"Xóa mục này?","th":"ลบรายการนี้หรือไม่?"},"delete this item?":{"en":"Delete this item?","zh":"删除此项？","fr":"Supprimer cet élément ?","ja":"この項目を削除しますか？","vi":"Xóa mục này?","th":"ลบรายการนี้หรือไม่?"},"ចែករំលែកទីតាំង · ឧបករណ៍":{"en":"Share location · devices","zh":"共享位置 · 设备","fr":"Partager position · appareils","ja":"位置の共有 · デバイス","vi":"Chia sẻ vị trí · thiết bị","th":"แชร์ตำแหน่ง · อุปกรณ์"},"share location · devices":{"en":"Share location · devices","zh":"共享位置 · 设备","fr":"Partager position · appareils","ja":"位置の共有 · デバイス","vi":"Chia sẻ vị trí · thiết bị","th":"แชร์ตำแหน่ง · อุปกรณ์"},"កំពុងភ្ជាប់ server…":{"en":"Connecting to server…","zh":"正在连接服务器…","fr":"Connexion au serveur…","ja":"サーバーに接続中…","vi":"Đang kết nối máy chủ…","th":"กำลังเชื่อมต่อเซิร์ฟเวอร์…"},"connecting to server…":{"en":"Connecting to server…","zh":"正在连接服务器…","fr":"Connexion au serveur…","ja":"サーバーに接続中…","vi":"Đang kết nối máy chủ…","th":"กำลังเชื่อมต่อเซิร์ฟเวอร์…"},"ចាកចេញ":{"en":"Sign out","zh":"退出","fr":"Déconnexion","ja":"サインアウト","vi":"Đăng xuất","th":"ออกจากระบบ"},"sign out":{"en":"Sign out","zh":"退出","fr":"Déconnexion","ja":"サインアウト","vi":"Đăng xuất","th":"ออกจากระบบ"},"ចែករំលែកទីតាំងខ្ញុំ":{"en":"Share my location","zh":"共享我的位置","fr":"Partager ma position","ja":"自分の位置を共有","vi":"Chia sẻ vị trí của tôi","th":"แชร์ตำแหน่งของฉัน"},"share my location":{"en":"Share my location","zh":"共享我的位置","fr":"Partager ma position","ja":"自分の位置を共有","vi":"Chia sẻ vị trí của tôi","th":"แชร์ตำแหน่งของฉัน"},"អ៊ីមែលអ្នកទទួល":{"en":"Recipient email","zh":"收件人邮箱","fr":"E-mail du destinataire","ja":"受信者のメール","vi":"Email người nhận","th":"อีเมลผู้รับ"},"recipient email":{"en":"Recipient email","zh":"收件人邮箱","fr":"E-mail du destinataire","ja":"受信者のメール","vi":"Email người nhận","th":"อีเมลผู้รับ"},"កន្លះម៉ោង":{"en":"Half hour","zh":"半小时","fr":"Une demi-heure","ja":"30分","vi":"Nửa giờ","th":"ครึ่งชั่วโมง"},"half hour":{"en":"Half hour","zh":"半小时","fr":"Une demi-heure","ja":"30分","vi":"Nửa giờ","th":"ครึ่งชั่วโมง"},"១ ម៉ោង":{"en":"1 hour","zh":"1 小时","fr":"1 heure","ja":"1時間","vi":"1 giờ","th":"1 ชั่วโมง"},"1 hour":{"en":"1 hour","zh":"1 小时","fr":"1 heure","ja":"1時間","vi":"1 giờ","th":"1 ชั่วโมง"},"ផ្ញើ":{"en":"Send","zh":"发送","fr":"Envoyer","ja":"送信","vi":"Gửi","th":"ส่ง"},"send":{"en":"Send","zh":"发送","fr":"Envoyer","ja":"送信","vi":"Gửi","th":"ส่ง"},"ទៅវិញទៅមក (គេឃើញខ្ញុំ ហើយខ្ញុំឃើញគេ)":{"en":"Mutual (they see me and I see them)","zh":"双向（对方看到我，我也看到对方）","fr":"Mutuel (ils me voient et je les vois)","ja":"相互（相手も自分も見える）","vi":"Hai chiều (họ thấy tôi và tôi thấy họ)","th":"สองทาง (เขาเห็นฉัน และฉันเห็นเขา)"},"mutual (they see me and i see them)":{"en":"Mutual (they see me and I see them)","zh":"双向（对方看到我，我也看到对方）","fr":"Mutuel (ils me voient et je les vois)","ja":"相互（相手も自分も見える）","vi":"Hai chiều (họ thấy tôi và tôi thấy họ)","th":"สองทาง (เขาเห็นฉัน และฉันเห็นเขา)"},"ទុកអេក្រង់បើកពេលកំពុងចែករំលែក":{"en":"Keep screen on while sharing","zh":"共享时保持屏幕常亮","fr":"Garder l'écran allumé pendant le partage","ja":"共有中は画面を点灯したままにする","vi":"Giữ màn hình sáng khi đang chia sẻ","th":"เปิดหน้าจอค้างไว้ขณะแชร์"},"keep screen on while sharing":{"en":"Keep screen on while sharing","zh":"共享时保持屏幕常亮","fr":"Garder l'écran allumé pendant le partage","ja":"共有中は画面を点灯したままにする","vi":"Giữ màn hình sáng khi đang chia sẻ","th":"เปิดหน้าจอค้างไว้ขณะแชร์"},"បិទការចែករំលែកទាំងអស់":{"en":"Stop all sharing","zh":"停止所有共享","fr":"Arrêter tout le partage","ja":"すべての共有を停止","vi":"Dừng mọi chia sẻ","th":"หยุดการแชร์ทั้งหมด"},"stop all sharing":{"en":"Stop all sharing","zh":"停止所有共享","fr":"Arrêter tout le partage","ja":"すべての共有を停止","vi":"Dừng mọi chia sẻ","th":"หยุดการแชร์ทั้งหมด"},"បិទការចែករំលែកទាំងអស់?":{"en":"Stop all sharing?","zh":"停止所有共享？","fr":"Arrêter tout le partage ?","ja":"すべての共有を停止しますか？","vi":"Dừng mọi chia sẻ?","th":"หยุดการแชร์ทั้งหมดหรือไม่?"},"stop all sharing?":{"en":"Stop all sharing?","zh":"停止所有共享？","fr":"Arrêter tout le partage ?","ja":"すべての共有を停止しますか？","vi":"Dừng mọi chia sẻ?","th":"หยุดการแชร์ทั้งหมดหรือไม่?"},"គេចែករំលែកមកខ្ញុំ":{"en":"Shared with me","zh":"与我共享","fr":"Partagé avec moi","ja":"自分に共有されたもの","vi":"Được chia sẻ với tôi","th":"แชร์ให้ฉัน"},"shared with me":{"en":"Shared with me","zh":"与我共享","fr":"Partagé avec moi","ja":"自分に共有されたもの","vi":"Được chia sẻ với tôi","th":"แชร์ให้ฉัน"},"ឧបករណ៍របស់ខ្ញុំ":{"en":"My devices","zh":"我的设备","fr":"Mes appareils","ja":"自分のデバイス","vi":"Thiết bị của tôi","th":"อุปกรณ์ของฉัน"},"my devices":{"en":"My devices","zh":"我的设备","fr":"Mes appareils","ja":"自分のデバイス","vi":"Thiết bị của tôi","th":"อุปกรณ์ของฉัน"},"ឈ្មោះឧបករណ៍នេះ":{"en":"This device's name","zh":"本设备名称","fr":"Nom de cet appareil","ja":"このデバイスの名前","vi":"Tên thiết bị này","th":"ชื่ออุปกรณ์นี้"},"this device's name":{"en":"This device's name","zh":"本设备名称","fr":"Nom de cet appareil","ja":"このデバイスの名前","vi":"Tên thiết bị này","th":"ชื่ออุปกรณ์นี้"},"តាមដានឧបករណ៍នេះ":{"en":"Track this device","zh":"跟踪此设备","fr":"Suivre cet appareil","ja":"このデバイスを追跡","vi":"Theo dõi thiết bị này","th":"ติดตามอุปกรณ์นี้"},"track this device":{"en":"Track this device","zh":"跟踪此设备","fr":"Suivre cet appareil","ja":"このデバイスを追跡","vi":"Theo dõi thiết bị này","th":"ติดตามอุปกรณ์นี้"},"ឃើញទីតាំងបានតែពេល app បើកលើឧបករណ៍នោះ ហើយមានអ៊ីនធឺណិត។ ឧបករណ៍ដែលមិនអាចបើក app (កាមេរ៉ា ។ល។) ចុច <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> ដើម្បីបាន key សម្រាប់ផ្ញើទីតាំងដោយ http។":{"en":"Location is visible only while the app is open on that device and it has internet. Devices that cannot open the app (cameras etc.) tap <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> to get a key for sending location over HTTP.","zh":"仅当应用在该设备上打开且有网络时才能看到位置。无法打开应用的设备（相机等）点击 <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> 获取密钥，通过 HTTP 发送位置。","fr":"La position n'est visible que si l'app est ouverte sur cet appareil avec internet. Les appareils ne pouvant pas ouvrir l'app (caméras etc.) appuient sur <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> pour obtenir une clé et envoyer la position en HTTP.","ja":"アプリを開けるデバイスとインターネット接続がある場合にのみ、その位置が表示されます。アプリを開けないデバイス（カメラなど）は <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> をタップしてキーを取得し、HTTP で位置を送信してください。","vi":"Chỉ thấy vị trí khi ứng dụng đang mở trên thiết bị đó và có internet. Thiết bị không thể mở ứng dụng (camera, v.v.) nhấn <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> để lấy khóa gửi vị trí qua HTTP.","th":"เห็นตำแหน่งได้เฉพาะเมื่อแอปเปิดอยู่บนอุปกรณ์นั้นและมีอินเทอร์เน็ต อุปกรณ์ที่เปิดแอปไม่ได้ (กล้อง ฯลฯ) ให้แตะ <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> เพื่อรับคีย์สำหรับส่งตำแหน่งผ่าน HTTP"},"location is visible only while the app is open on that device and it has internet. devices that cannot open the app (cameras etc.) tap <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> to get a key for sending location over http.":{"en":"Location is visible only while the app is open on that device and it has internet. Devices that cannot open the app (cameras etc.) tap <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> to get a key for sending location over HTTP.","zh":"仅当应用在该设备上打开且有网络时才能看到位置。无法打开应用的设备（相机等）点击 <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> 获取密钥，通过 HTTP 发送位置。","fr":"La position n'est visible que si l'app est ouverte sur cet appareil avec internet. Les appareils ne pouvant pas ouvrir l'app (caméras etc.) appuient sur <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> pour obtenir une clé et envoyer la position en HTTP.","ja":"アプリを開けるデバイスとインターネット接続がある場合にのみ、その位置が表示されます。アプリを開けないデバイス（カメラなど）は <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> をタップしてキーを取得し、HTTP で位置を送信してください。","vi":"Chỉ thấy vị trí khi ứng dụng đang mở trên thiết bị đó và có internet. Thiết bị không thể mở ứng dụng (camera, v.v.) nhấn <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> để lấy khóa gửi vị trí qua HTTP.","th":"เห็นตำแหน่งได้เฉพาะเมื่อแอปเปิดอยู่บนอุปกรณ์นั้นและมีอินเทอร์เน็ต อุปกรณ์ที่เปิดแอปไม่ได้ (กล้อง ฯลฯ) ให้แตะ <svg aria-hidden=\"true\"><use href=\"#i-key\"/></svg> เพื่อรับคีย์สำหรับส่งตำแหน่งผ่าน HTTP"},"បានទប់ស្កាត់":{"en":"Blocked","zh":"已屏蔽","fr":"Bloqués","ja":"ブロック済み","vi":"Đã chặn","th":"ที่ถูกบล็อก"},"blocked":{"en":"Blocked","zh":"已屏蔽","fr":"Bloqués","ja":"ブロック済み","vi":"Đã chặn","th":"ที่ถูกบล็อก"},"រង់ចាំគេយល់ព្រម":{"en":"Waiting for approval","zh":"等待对方同意","fr":"En attente d'accord","ja":"承認待ち","vi":"Đang chờ chấp thuận","th":"รอการอนุมัติ"},"waiting for approval":{"en":"Waiting for approval","zh":"等待对方同意","fr":"En attente d'accord","ja":"承認待ち","vi":"Đang chờ chấp thuận","th":"รอการอนุมัติ"},"កំពុងចែករំលែក":{"en":"Sharing","zh":"共享中","fr":"Partage en cours","ja":"共有中","vi":"Đang chia sẻ","th":"กำลังแชร์"},"sharing":{"en":"Sharing","zh":"共享中","fr":"Partage en cours","ja":"共有中","vi":"Đang chia sẻ","th":"กำลังแชร์"},"ដល់":{"en":"until ","zh":"直到 ","fr":"jusqu'à ","ja":"〜 ","vi":"đến ","th":"จนถึง "},"until":{"en":"until ","zh":"直到 ","fr":"jusqu'à ","ja":"〜 ","vi":"đến ","th":"จนถึง "},"ដល់បងបិទ":{"en":"until you stop it","zh":"直到您停止","fr":"jusqu'à ce que vous arrêtiez","ja":"停止するまで","vi":"cho đến khi bạn dừng","th":"จนกว่าคุณจะหยุด"},"until you stop it":{"en":"until you stop it","zh":"直到您停止","fr":"jusqu'à ce que vous arrêtiez","ja":"停止するまで","vi":"cho đến khi bạn dừng","th":"จนกว่าคุณจะหยุด"},"បោះបង់":{"en":"Cancel","zh":"取消","fr":"Annuler","ja":"キャンセル","vi":"Hủy","th":"ยกเลิก"},"cancel":{"en":"Cancel","zh":"取消","fr":"Annuler","ja":"キャンセル","vi":"Hủy","th":"ยกเลิก"},"បិទ":{"en":"Closed ","zh":"关闭 ","fr":"Fermé ","ja":"終了 ","vi":"Đóng ","th":"ปิด "},"stop":{"en":"Stop","zh":"停止","fr":"Arrêter","ja":"停止","vi":"Dừng","th":"หยุด"},"យល់ព្រម":{"en":"Accept","zh":"同意","fr":"Accepter","ja":"同意","vi":"Đồng ý","th":"ยอมรับ"},"accept":{"en":"Accept","zh":"同意","fr":"Accepter","ja":"同意","vi":"Đồng ý","th":"ยอมรับ"},"បដិសេធ":{"en":"Decline","zh":"拒绝","fr":"Refuser","ja":"拒否","vi":"Từ chối","th":"ปฏิเสธ"},"decline":{"en":"Decline","zh":"拒绝","fr":"Refuser","ja":"拒否","vi":"Từ chối","th":"ปฏิเสธ"},"ទប់ស្កាត់":{"en":"Block","zh":"屏蔽","fr":"Bloquer","ja":"ブロック","vi":"Chặn","th":"บล็อก"},"block":{"en":"Block","zh":"屏蔽","fr":"Bloquer","ja":"ブロック","vi":"Chặn","th":"บล็อก"},"ដោះចេញ":{"en":"Unblock","zh":"取消屏蔽","fr":"Débloquer","ja":"ブロック解除","vi":"Bỏ chặn","th":"เลิกบล็อก"},"unblock":{"en":"Unblock","zh":"取消屏蔽","fr":"Débloquer","ja":"ブロック解除","vi":"Bỏ chặn","th":"เลิกบล็อก"},"ចែករំលែកត្រឡប់":{"en":"Share back","zh":"回共享","fr":"Partager en retour","ja":"共有し返す","vi":"Chia sẻ lại","th":"แชร์กลับ"},"share back":{"en":"Share back","zh":"回共享","fr":"Partager en retour","ja":"共有し返す","vi":"Chia sẻ lại","th":"แชร์กลับ"},"ទីតាំង":{"en":"Location ","zh":"位置 ","fr":"Position ","ja":"位置 ","vi":"Vị trí ","th":"ตำแหน่ง "},"location":{"en":"Location ","zh":"位置 ","fr":"Position ","ja":"位置 ","vi":"Vị trí ","th":"ตำแหน่ง "},"មិនទាន់មានទីតាំង":{"en":"No location yet","zh":"暂无位置","fr":"Pas encore de position","ja":"まだ位置情報がありません","vi":"Chưa có vị trí","th":"ยังไม่มีตำแหน่ง"},"no location yet":{"en":"No location yet","zh":"暂无位置","fr":"Pas encore de position","ja":"まだ位置情報がありません","vi":"Chưa có vị trí","th":"ยังไม่มีตำแหน่ง"},"មិនទាន់មាន":{"en":"None yet","zh":"暂无","fr":"Aucun","ja":"まだありません","vi":"Chưa có","th":"ยังไม่มี"},"none yet":{"en":"None yet","zh":"暂无","fr":"Aucun","ja":"まだありません","vi":"Chưa có","th":"ยังไม่มี"},"គ្មានទីតាំង":{"en":"No location","zh":"无位置","fr":"Pas de position","ja":"位置情報なし","vi":"Không có vị trí","th":"ไม่มีตำแหน่ง"},"no location":{"en":"No location","zh":"无位置","fr":"Pas de position","ja":"位置情報なし","vi":"Không có vị trí","th":"ไม่มีตำแหน่ง"},"(នេះ)":{"en":"(this)","zh":"（本机）","fr":"(celui-ci)","ja":"（この端末）","vi":"(thiết bị này)","th":"(เครื่องนี้)"},"(this)":{"en":"(this)","zh":"（本机）","fr":"(celui-ci)","ja":"（この端末）","vi":"(thiết bị này)","th":"(เครื่องนี้)"},"បើក":{"en":"Open ","zh":"打开 ","fr":"Ouvert ","ja":"起動 ","vi":"Mở ","th":"เปิด "},"open":{"en":"Open ","zh":"打开 ","fr":"Ouvert ","ja":"起動 ","vi":"Mở ","th":"เปิด "},"closed":{"en":"Closed ","zh":"关闭 ","fr":"Fermé ","ja":"終了 ","vi":"Đóng ","th":"ปิด "},"លាក់":{"en":"Hidden","zh":"隐藏","fr":"Masqué","ja":"非表示","vi":"Ẩn","th":"ซ่อน"},"hidden":{"en":"Hidden","zh":"隐藏","fr":"Masqué","ja":"非表示","vi":"Ẩn","th":"ซ่อน"},"ចាស់ · ទំនងបិទ":{"en":"Stale · likely closed","zh":"已过期 · 可能已关闭","fr":"Ancien · probablement fermé","ja":"古い · 閉じている可能性","vi":"Cũ · có thể đã đóng","th":"ข้อมูลเก่า · น่าจะปิดอยู่"},"stale · likely closed":{"en":"Stale · likely closed","zh":"已过期 · 可能已关闭","fr":"Ancien · probablement fermé","ja":"古い · 閉じている可能性","vi":"Cũ · có thể đã đóng","th":"ข้อมูลเก่า · น่าจะปิดอยู่"},"ឥឡូវ":{"en":"now","zh":"刚刚","fr":"à l'instant","ja":"今","vi":"bây giờ","th":"ตอนนี้"},"now":{"en":"now","zh":"刚刚","fr":"à l'instant","ja":"今","vi":"bây giờ","th":"ตอนนี้"},"នាទីមុន":{"en":" min ago","zh":" 分钟前","fr":" min","ja":" 分前","vi":" phút trước","th":" นาทีที่แล้ว"},"min ago":{"en":" min ago","zh":" 分钟前","fr":" min","ja":" 分前","vi":" phút trước","th":" นาทีที่แล้ว"},"ម៉ោងមុន":{"en":" h ago","zh":" 小时前","fr":" h","ja":" 時間前","vi":" giờ trước","th":" ชั่วโมงที่แล้ว"},"h ago":{"en":" h ago","zh":" 小时前","fr":" h","ja":" 時間前","vi":" giờ trước","th":" ชั่วโมงที่แล้ว"},"កំពុងតាមដាន · ចុចដើម្បីឈប់":{"en":"Tracking · tap to stop","zh":"跟踪中 · 点击停止","fr":"Suivi actif · appuyez pour arrêter","ja":"追跡中 · タップで停止","vi":"Đang theo dõi · nhấn để dừng","th":"กำลังติดตาม · แตะเพื่อหยุด"},"tracking · tap to stop":{"en":"Tracking · tap to stop","zh":"跟踪中 · 点击停止","fr":"Suivi actif · appuyez pour arrêter","ja":"追跡中 · タップで停止","vi":"Đang theo dõi · nhấn để dừng","th":"กำลังติดตาม · แตะเพื่อหยุด"},"កំពុងទាញម៉ូដែល (ត្រូវអ៊ីនធឺណិតលើកដំបូង)…":{"en":"Loading model (internet needed first time)…","zh":"正在下载模型（首次需联网）…","fr":"Chargement du modèle (internet requis la première fois)…","ja":"モデルを読み込み中（初回はネットが必要）…","vi":"Đang tải mô hình (lần đầu cần internet)…","th":"กำลังโหลดโมเดล (ครั้งแรกต้องใช้อินเทอร์เน็ต)…"},"loading model (internet needed first time)…":{"en":"Loading model (internet needed first time)…","zh":"正在下载模型（首次需联网）…","fr":"Chargement du modèle (internet requis la première fois)…","ja":"モデルを読み込み中（初回はネットが必要）…","vi":"Đang tải mô hình (lần đầu cần internet)…","th":"กำลังโหลดโมเดล (ครั้งแรกต้องใช้อินเทอร์เน็ต)…"},"កំពុងស្កេនឡើងវិញ…":{"en":"Rescanning…","zh":"重新扫描中…","fr":"Nouveau scan…","ja":"再スキャン中…","vi":"Đang quét lại…","th":"กำลังสแกนใหม่…"},"rescanning…":{"en":"Rescanning…","zh":"重新扫描中…","fr":"Nouveau scan…","ja":"再スキャン中…","vi":"Đang quét lại…","th":"กำลังสแกนใหม่…"},"ស្កេនឡើងវិញរួច · លទ្ធផលចាស់នៅរក្សា":{"en":"Rescan done · old results kept","zh":"重新扫描完成 · 保留旧结果","fr":"Scan refait · anciens résultats conservés","ja":"再スキャン完了 · 以前の結果は保持","vi":"Quét lại xong · giữ kết quả cũ","th":"สแกนใหม่เสร็จ · เก็บผลลัพธ์เก่าไว้"},"rescan done · old results kept":{"en":"Rescan done · old results kept","zh":"重新扫描完成 · 保留旧结果","fr":"Scan refait · anciens résultats conservés","ja":"再スキャン完了 · 以前の結果は保持","vi":"Quét lại xong · giữ kết quả cũ","th":"สแกนใหม่เสร็จ · เก็บผลลัพธ์เก่าไว้"},"ស្កេនមិនបាន:":{"en":"Scan failed: ","zh":"扫描失败：","fr":"Échec du scan : ","ja":"スキャン失敗： ","vi":"Quét thất bại: ","th":"สแกนล้มเหลว: "},"scan failed:":{"en":"Scan failed: ","zh":"扫描失败：","fr":"Échec du scan : ","ja":"スキャン失敗： ","vi":"Quét thất bại: ","th":"สแกนล้มเหลว: "},"កំពុងវិភាគ":{"en":"Analyzing ","zh":"分析中 ","fr":"Analyse ","ja":"分析中 ","vi":"Đang phân tích ","th":"กำลังวิเคราะห์ "},"analyzing":{"en":"Analyzing ","zh":"分析中 ","fr":"Analyse ","ja":"分析中 ","vi":"Đang phân tích ","th":"กำลังวิเคราะห์ "},"វិភាគមិនបាន:":{"en":"Analysis failed: ","zh":"分析失败：","fr":"Échec de l'analyse : ","ja":"分析失敗： ","vi":"Phân tích thất bại: ","th":"วิเคราะห์ล้มเหลว: "},"analysis failed:":{"en":"Analysis failed: ","zh":"分析失败：","fr":"Échec de l'analyse : ","ja":"分析失敗： ","vi":"Phân tích thất bại: ","th":"วิเคราะห์ล้มเหลว: "},"វិភាគរួច · សូមពិនិត្យលទ្ធផល":{"en":"Done · check results","zh":"完成 · 请查看结果","fr":"Terminé · vérifiez les résultats","ja":"完了 · 結果を確認してください","vi":"Xong · hãy kiểm tra kết quả","th":"เสร็จแล้ว · โปรดตรวจสอบผลลัพธ์"},"done · check results":{"en":"Done · check results","zh":"完成 · 请查看结果","fr":"Terminé · vérifiez les résultats","ja":"完了 · 結果を確認してください","vi":"Xong · hãy kiểm tra kết quả","th":"เสร็จแล้ว · โปรดตรวจสอบผลลัพธ์"},"ឯកសារមិនត្រឹមត្រូវ (ត្រូវជារូប ≤ 25mb)":{"en":"Invalid file (must be an image ≤ 25MB)","zh":"文件无效（必须是图片 ≤ 25MB）","fr":"Fichier invalide (image ≤ 25 Mo requis)","ja":"無効なファイル（25MB 以下の画像が必要）","vi":"Tệp không hợp lệ (phải là ảnh ≤ 25MB)","th":"ไฟล์ไม่ถูกต้อง (ต้องเป็นรูปภาพ ≤ 25MB)"},"invalid file (must be an image ≤ 25mb)":{"en":"Invalid file (must be an image ≤ 25MB)","zh":"文件无效（必须是图片 ≤ 25MB）","fr":"Fichier invalide (image ≤ 25 Mo requis)","ja":"無効なファイル（25MB 以下の画像が必要）","vi":"Tệp không hợp lệ (phải là ảnh ≤ 25MB)","th":"ไฟล์ไม่ถูกต้อง (ต้องเป็นรูปภาพ ≤ 25MB)"},"ថតគ្រប់":{"en":"All ","zh":"已拍满 ","fr":"Les ","ja":"撮影完了 ","vi":"Đã chụp đủ ","th":"ถ่ายครบ "},"all":{"en":"All ","zh":"已拍满 ","fr":"Les ","ja":"撮影完了 ","vi":"Đã chụp đủ ","th":"ถ่ายครบ "},"រូប · ចុច \"បញ្ចប់\"":{"en":" shots · tap \"Finish\"","zh":" 张 · 点击“完成”","fr":" vues · appuyez sur \"Terminer\"","ja":" 枚 · 「完了」をタップ","vi":" ảnh · nhấn \"Hoàn tất\"","th":" รูป · แตะ \"เสร็จสิ้น\""},"shots · tap \"finish\"":{"en":" shots · tap \"Finish\"","zh":" 张 · 点击“完成”","fr":" vues · appuyez sur \"Terminer\"","ja":" 枚 · 「完了」をタップ","vi":" ảnh · nhấn \"Hoàn tất\"","th":" รูป · แตะ \"เสร็จสิ้น\""},"គ្រប់ហើយ ចុច \"បញ្ចប់\"":{"en":"All taken, tap \"Finish\"","zh":"已拍满，点击“完成”","fr":"Tout est pris, appuyez sur \"Terminer\"","ja":"すべて撮影済み。「完了」をタップ","vi":"Đã chụp hết, nhấn \"Hoàn tất\"","th":"ถ่ายครบแล้ว แตะ \"เสร็จสิ้น\""},"all taken, tap \"finish\"":{"en":"All taken, tap \"Finish\"","zh":"已拍满，点击“完成”","fr":"Tout est pris, appuyez sur \"Terminer\"","ja":"すべて撮影済み。「完了」をタップ","vi":"Đã chụp hết, nhấn \"Hoàn tất\"","th":"ถ่ายครบแล้ว แตะ \"เสร็จสิ้น\""},"បញ្ចប់ 360° · កែលេខ +/− ហើយ save":{"en":"360° done · adjust counts and Save","zh":"360° 完成 · 调整数字后保存","fr":"360° terminé · ajustez les chiffres puis Enregistrer","ja":"360° 完了 · 数を調整して保存","vi":"Xong 360° · chỉnh số lượng rồi Lưu","th":"360° เสร็จแล้ว · ปรับตัวเลขแล้วบันทึก"},"360° done · adjust counts and save":{"en":"360° done · adjust counts and Save","zh":"360° 完成 · 调整数字后保存","fr":"360° terminé · ajustez les chiffres puis Enregistrer","ja":"360° 完了 · 数を調整して保存","vi":"Xong 360° · chỉnh số lượng rồi Lưu","th":"360° เสร็จแล้ว · ปรับตัวเลขแล้วบันทึก"},"រូប":{"en":"Photo ","zh":"第 ","fr":"Photo ","ja":"写真 ","vi":"Ảnh ","th":"รูปที่ "},"photo":{"en":"Photo ","zh":"第 ","fr":"Photo ","ja":"写真 ","vi":"Ảnh ","th":"รูปที่ "},"កំពុងយកទីតាំង…":{"en":"Getting location…","zh":"正在获取位置…","fr":"Obtention de la position…","ja":"位置を取得中…","vi":"Đang lấy vị trí…","th":"กำลังรับตำแหน่ง…"},"getting location…":{"en":"Getting location…","zh":"正在获取位置…","fr":"Obtention de la position…","ja":"位置を取得中…","vi":"Đang lấy vị trí…","th":"กำลังรับตำแหน่ง…"},"យកទីតាំងមិនបាន (បើកការអនុញ្ញាត gps)":{"en":"Couldn't get location (allow GPS permission)","zh":"无法获取位置（请允许 GPS 权限）","fr":"Position indisponible (autorisez le GPS)","ja":"位置を取得できません（GPS の許可を有効にしてください）","vi":"Không lấy được vị trí (hãy cho phép GPS)","th":"ไม่สามารถรับตำแหน่ง (โปรดอนุญาต GPS)"},"couldn't get location (allow gps permission)":{"en":"Couldn't get location (allow GPS permission)","zh":"无法获取位置（请允许 GPS 权限）","fr":"Position indisponible (autorisez le GPS)","ja":"位置を取得できません（GPS の許可を有効にしてください）","vi":"Không lấy được vị trí (hãy cho phép GPS)","th":"ไม่สามารถรับตำแหน่ง (โปรดอนุญาต GPS)"},"បានទីតាំង":{"en":"Location acquired","zh":"已获取位置","fr":"Position obtenue","ja":"位置を取得しました","vi":"Đã lấy vị trí","th":"ได้รับตำแหน่งแล้ว"},"location acquired":{"en":"Location acquired","zh":"已获取位置","fr":"Position obtenue","ja":"位置を取得しました","vi":"Đã lấy vị trí","th":"ได้รับตำแหน่งแล้ว"},"ផ្ញើទីតាំងទៅ ki ✔":{"en":"Location sent to KI ✔","zh":"位置已发送到 KI ✔","fr":"Position envoyée à KI ✔","ja":"位置を KI に送信しました ✔","vi":"Đã gửi vị trí tới KI ✔","th":"ส่งตำแหน่งไปยัง KI แล้ว ✔"},"location sent to ki ✔":{"en":"Location sent to KI ✔","zh":"位置已发送到 KI ✔","fr":"Position envoyée à KI ✔","ja":"位置を KI に送信しました ✔","vi":"Đã gửi vị trí tới KI ✔","th":"ส่งตำแหน่งไปยัง KI แล้ว ✔"},"ki មិនឆ្លើយតប":{"en":"KI not responding","zh":"KI 无响应","fr":"KI ne répond pas","ja":"KI が応答しません","vi":"KI không phản hồi","th":"KI ไม่ตอบสนอง"},"ki not responding":{"en":"KI not responding","zh":"KI 无响应","fr":"KI ne répond pas","ja":"KI が応答しません","vi":"KI không phản hồi","th":"KI ไม่ตอบสนอง"},"រកមិនឃើញឈ្មោះ":{"en":"No name found","zh":"未找到名称","fr":"Aucun nom trouvé","ja":"名前が見つかりません","vi":"Không tìm thấy tên","th":"ไม่พบชื่อ"},"no name found":{"en":"No name found","zh":"未找到名称","fr":"Aucun nom trouvé","ja":"名前が見つかりません","vi":"Không tìm thấy tên","th":"ไม่พบชื่อ"},"រកមិនបាន (ត្រូវអ៊ីនធឺណិត)":{"en":"Not found (internet required)","zh":"未找到（需联网）","fr":"Introuvable (internet requis)","ja":"見つかりません（ネット接続が必要）","vi":"Không tìm thấy (cần internet)","th":"ไม่พบ (ต้องใช้อินเทอร์เน็ต)"},"not found (internet required)":{"en":"Not found (internet required)","zh":"未找到（需联网）","fr":"Introuvable (internet requis)","ja":"見つかりません（ネット接続が必要）","vi":"Không tìm thấy (cần internet)","th":"ไม่พบ (ต้องใช้อินเทอร์เน็ต)"},"ថតរូបជាមុន":{"en":"Take a photo first","zh":"请先拍照","fr":"Prenez d'abord une photo","ja":"先に写真を撮ってください","vi":"Hãy chụp ảnh trước","th":"ถ่ายรูปก่อน"},"take a photo first":{"en":"Take a photo first","zh":"请先拍照","fr":"Prenez d'abord une photo","ja":"先に写真を撮ってください","vi":"Hãy chụp ảnh trước","th":"ถ่ายรูปก่อน"},"ទម្រង់មិនត្រឹមត្រូវ":{"en":"Invalid format","zh":"格式无效","fr":"Format invalide","ja":"形式が無効です","vi":"Định dạng không hợp lệ","th":"รูปแบบไม่ถูกต้อง"},"invalid format":{"en":"Invalid format","zh":"格式无效","fr":"Format invalide","ja":"形式が無効です","vi":"Định dạng không hợp lệ","th":"รูปแบบไม่ถูกต้อง"},"អ៊ីមែលមិនត្រូវ":{"en":"Invalid email","zh":"邮箱无效","fr":"E-mail invalide","ja":"メールアドレスが無効です","vi":"Email không hợp lệ","th":"อีเมลไม่ถูกต้อง"},"invalid email":{"en":"Invalid email","zh":"邮箱无效","fr":"E-mail invalide","ja":"メールアドレスが無効です","vi":"Email không hợp lệ","th":"อีเมลไม่ถูกต้อง"},"មិនអាចចែករំលែកទៅខ្លួនឯងបានទេ":{"en":"Cannot share with yourself","zh":"不能共享给自己","fr":"Impossible de partager avec soi-même","ja":"自分自身とは共有できません","vi":"Không thể chia sẻ với chính mình","th":"ไม่สามารถแชร์กับตัวเองได้"},"cannot share with yourself":{"en":"Cannot share with yourself","zh":"不能共享给自己","fr":"Impossible de partager avec soi-même","ja":"自分自身とは共有できません","vi":"Không thể chia sẻ với chính mình","th":"ไม่สามารถแชร์กับตัวเองได้"},"មានសំណើនេះរួចហើយ":{"en":"Request already exists","zh":"请求已存在","fr":"Demande déjà existante","ja":"このリクエストは既に存在します","vi":"Yêu cầu này đã tồn tại","th":"มีคำขอนี้อยู่แล้ว"},"request already exists":{"en":"Request already exists","zh":"请求已存在","fr":"Demande déjà existante","ja":"このリクエストは既に存在します","vi":"Yêu cầu này đã tồn tại","th":"มีคำขอนี้อยู่แล้ว"},"ច្រើនពេក សូមបិទខ្លះសិន":{"en":"Too many, stop some first","zh":"太多，请先停止一些","fr":"Trop nombreux, arrêtez-en d'abord","ja":"多すぎます。先にいくつか停止してください","vi":"Quá nhiều, hãy dừng bớt trước","th":"มากเกินไป โปรดหยุดบางส่วนก่อน"},"too many, stop some first":{"en":"Too many, stop some first","zh":"太多，请先停止一些","fr":"Trop nombreux, arrêtez-en d'abord","ja":"多すぎます。先にいくつか停止してください","vi":"Quá nhiều, hãy dừng bớt trước","th":"มากเกินไป โปรดหยุดบางส่วนก่อน"},"រកមិនឃើញ":{"en":"Not found","zh":"未找到","fr":"Introuvable","ja":"見つかりません","vi":"Không tìm thấy","th":"ไม่พบ"},"not found":{"en":"Not found","zh":"未找到","fr":"Introuvable","ja":"見つかりません","vi":"Không tìm thấy","th":"ไม่พบ"},"ញឹកពេក សូមរង់ចាំបន្តិច":{"en":"Too frequent, wait a bit","zh":"过于频繁，请稍候","fr":"Trop fréquent, patientez","ja":"頻度が高すぎます。少し待ってください","vi":"Quá thường xuyên, hãy chờ một chút","th":"บ่อยเกินไป โปรดรอสักครู่"},"too frequent, wait a bit":{"en":"Too frequent, wait a bit","zh":"过于频繁，请稍候","fr":"Trop fréquent, patientez","ja":"頻度が高すぎます。少し待ってください","vi":"Quá thường xuyên, hãy chờ một chút","th":"บ่อยเกินไป โปรดรอสักครู่"},"សូមចូលម្តងទៀត":{"en":"Please sign in again","zh":"请重新登录","fr":"Veuillez vous reconnecter","ja":"もう一度サインインしてください","vi":"Vui lòng đăng nhập lại","th":"โปรดเข้าสู่ระบบอีกครั้ง"},"please sign in again":{"en":"Please sign in again","zh":"请重新登录","fr":"Veuillez vous reconnecter","ja":"もう一度サインインしてください","vi":"Vui lòng đăng nhập lại","th":"โปรดเข้าสู่ระบบอีกครั้ง"},"មិនអនុញ្ញាត":{"en":"Not allowed","zh":"不允许","fr":"Non autorisé","ja":"許可されていません","vi":"Không được phép","th":"ไม่อนุญาต"},"not allowed":{"en":"Not allowed","zh":"不允许","fr":"Non autorisé","ja":"許可されていません","vi":"Không được phép","th":"ไม่อนุญาต"},"ចូលមិនបាន (google មិនទទួលស្គាល់)":{"en":"Sign-in failed (Google rejected it)","zh":"登录失败（Google 不认可）","fr":"Connexion échouée (refusée par Google)","ja":"サインイン失敗（Google に拒否されました）","vi":"Đăng nhập thất bại (Google từ chối)","th":"เข้าสู่ระบบล้มเหลว (Google ปฏิเสธ)"},"sign-in failed (google rejected it)":{"en":"Sign-in failed (Google rejected it)","zh":"登录失败（Google 不认可）","fr":"Connexion échouée (refusée par Google)","ja":"サインイン失敗（Google に拒否されました）","vi":"Đăng nhập thất bại (Google từ chối)","th":"เข้าสู่ระบบล้มเหลว (Google ปฏิเสธ)"},"server មិនទាន់មាន google client id":{"en":"Server has no Google Client ID yet","zh":"服务器尚无 Google Client ID","fr":"Le serveur n'a pas encore de Google Client ID","ja":"サーバーにはまだ Google Client ID がありません","vi":"Máy chủ chưa có Google Client ID","th":"เซิร์ฟเวอร์ยังไม่มี Google Client ID"},"server has no google client id yet":{"en":"Server has no Google Client ID yet","zh":"服务器尚无 Google Client ID","fr":"Le serveur n'a pas encore de Google Client ID","ja":"サーバーにはまだ Google Client ID がありません","vi":"Máy chủ chưa có Google Client ID","th":"เซิร์ฟเวอร์ยังไม่มี Google Client ID"},"បានផ្ញើសំណើ · រង់ចាំគេយល់ព្រម":{"en":"Request sent · waiting for approval","zh":"请求已发送 · 等待对方同意","fr":"Demande envoyée · en attente d'accord","ja":"リクエスト送信済み · 承認待ち","vi":"Đã gửi yêu cầu · đang chờ chấp thuận","th":"ส่งคำขอแล้ว · รอการอนุมัติ"},"request sent · waiting for approval":{"en":"Request sent · waiting for approval","zh":"请求已发送 · 等待对方同意","fr":"Demande envoyée · en attente d'accord","ja":"リクエスト送信済み · 承認待ち","vi":"Đã gửi yêu cầu · đang chờ chấp thuận","th":"ส่งคำขอแล้ว · รอการอนุมัติ"},"បានបិទទាំងអស់":{"en":"All stopped","zh":"已全部停止","fr":"Tout est arrêté","ja":"すべて停止しました","vi":"Đã dừng tất cả","th":"หยุดทั้งหมดแล้ว"},"all stopped":{"en":"All stopped","zh":"已全部停止","fr":"Tout est arrêté","ja":"すべて停止しました","vi":"Đã dừng tất cả","th":"หยุดทั้งหมดแล้ว"},"បានផ្ញើសំណើត្រឡប់":{"en":"Return request sent","zh":"回共享请求已发送","fr":"Demande réciproque envoyée","ja":"返信リクエストを送信しました","vi":"Đã gửi yêu cầu chia sẻ lại","th":"ส่งคำขอแชร์กลับแล้ว"},"return request sent":{"en":"Return request sent","zh":"回共享请求已发送","fr":"Demande réciproque envoyée","ja":"返信リクエストを送信しました","vi":"Đã gửi yêu cầu chia sẻ lại","th":"ส่งคำขอแชร์กลับแล้ว"},"បាន key · ចម្លងទុក":{"en":"Key generated · copy it now","zh":"已生成密钥 · 请立即复制","fr":"Clé générée · copiez-la maintenant","ja":"キーを生成しました · 今すぐコピーしてください","vi":"Đã tạo khóa · hãy sao chép ngay","th":"สร้างคีย์แล้ว · คัดลอกทันที"},"key generated · copy it now":{"en":"Key generated · copy it now","zh":"已生成密钥 · 请立即复制","fr":"Clé générée · copiez-la maintenant","ja":"キーを生成しました · 今すぐコピーしてください","vi":"Đã tạo khóa · hãy sao chép ngay","th":"สร้างคีย์แล้ว · คัดลอกทันที"},"ចែករំលែកមិនបាន":{"en":"Share failed","zh":"共享失败","fr":"Échec du partage","ja":"共有に失敗しました","vi":"Chia sẻ thất bại","th":"แชร์ไม่สำเร็จ"},"share failed":{"en":"Share failed","zh":"共享失败","fr":"Échec du partage","ja":"共有に失敗しました","vi":"Chia sẻ thất bại","th":"แชร์ไม่สำเร็จ"},"បានចម្លង link ទីតាំង":{"en":"Location link copied","zh":"已复制位置链接","fr":"Lien de position copié","ja":"位置リンクをコピーしました","vi":"Đã sao chép liên kết vị trí","th":"คัดลอกลิงก์ตำแหน่งแล้ว"},"location link copied":{"en":"Location link copied","zh":"已复制位置链接","fr":"Lien de position copié","ja":"位置リンクをコピーしました","vi":"Đã sao chép liên kết vị trí","th":"คัดลอกลิงก์ตำแหน่งแล้ว"},"ទីតាំង:":{"en":"Location: ","zh":"位置：","fr":"Position : ","ja":"位置： ","vi":"Vị trí: ","th":"ตำแหน่ง: "},"location:":{"en":"Location: ","zh":"位置：","fr":"Position : ","ja":"位置： ","vi":"Vị trí: ","th":"ตำแหน่ง: "},"server url":{"en":"Server URL","zh":"服务器地址","fr":"URL du serveur","ja":"サーバー URL","vi":"URL máy chủ","th":"URL เซิร์ฟเวอร์"},"server url ត្រូវចាប់ផ្តើមដោយ http:// ឬ https://":{"en":"Server URL must start with http:// or https://","zh":"服务器地址必须以 http:// 或 https:// 开头","fr":"L'URL du serveur doit commencer par http:// ou https://","ja":"サーバー URL は http:// または https:// で始まる必要があります","vi":"URL máy chủ phải bắt đầu bằng http:// hoặc https://","th":"URL เซิร์ฟเวอร์ต้องขึ้นต้นด้วย http:// หรือ https://"},"server url must start with http:// or https://":{"en":"Server URL must start with http:// or https://","zh":"服务器地址必须以 http:// 或 https:// 开头","fr":"L'URL du serveur doit commencer par http:// ou https://","ja":"サーバー URL は http:// または https:// で始まる必要があります","vi":"URL máy chủ phải bắt đầu bằng http:// hoặc https://","th":"URL เซิร์ฟเวอร์ต้องขึ้นต้นด้วย http:// หรือ https://"},"ok":{"en":"OK","zh":"确定","fr":"OK","ja":"OK","vi":"OK","th":"ตกลง"},"កាមេរ៉ា":{"km":"កាមេរ៉ា","en":"Camera","zh":"相机","fr":"Caméra","ja":"カメラ","vi":"Máy ảnh","th":"กล้อง"},"camera":{"km":"កាមេរ៉ា","en":"Camera","zh":"相机","fr":"Caméra","ja":"カメラ","vi":"Máy ảnh","th":"กล้อง"},"ស្កេន 360°":{"km":"ស្កេន 360°","en":"360° Scan","zh":"360° 扫描","fr":"Scan 360°","ja":"360° スキャン","vi":"Quét 360°","th":"สแกน 360°"},"gps":{"km":"GPS","en":"GPS","zh":"定位","fr":"GPS","ja":"GPS","vi":"GPS","th":"GPS"},"ចែករំលែក":{"km":"ចែករំលែក","en":"Share","zh":"共享","fr":"Partager","ja":"共有","vi":"Chia sẻ","th":"แชร์"},"share":{"km":"ចែករំលែក","en":"Share","zh":"共享","fr":"Partager","ja":"共有","vi":"Chia sẻ","th":"แชร์"},"ទំព័រដើម":{"km":"ទំព័រដើម","en":"Home","zh":"主页","fr":"Accueil","ja":"ホーム","vi":"Trang chủ","th":"หน้าหลัก"},"home":{"km":"ទំព័រដើម","en":"Home","zh":"主页","fr":"Accueil","ja":"ホーム","vi":"Trang chủ","th":"หน้าหลัก"},"ប្រវត្តិ":{"km":"ប្រវត្តិ","en":"History","zh":"历史","fr":"Historique","ja":"履歴","vi":"Lịch sử","th":"ประวัติ"},"history":{"km":"ប្រវត្តិ","en":"History","zh":"历史","fr":"Historique","ja":"履歴","vi":"Lịch sử","th":"ประวัติ"},"លទ្ធផល":{"km":"លទ្ធផល","en":"Results","zh":"结果","fr":"Résultats","ja":"結果","vi":"Kết quả","th":"ผลลัพธ์"},"results":{"km":"លទ្ធផល","en":"Results","zh":"结果","fr":"Résultats","ja":"結果","vi":"Kết quả","th":"ผลลัพธ์"},"ការកំណត់":{"km":"ការកំណត់","en":"Settings","zh":"设置","fr":"Paramètres","ja":"設定","vi":"Cài đặt","th":"ตั้งค่า"},"settings":{"km":"ការកំណត់","en":"Settings","zh":"设置","fr":"Paramètres","ja":"設定","vi":"Cài đặt","th":"ตั้งค่า"},"ពណ៌យប់/ថ្ងៃ":{"km":"ពណ៌យប់/ថ្ងៃ","en":"Day / night","zh":"日间/夜间","fr":"Jour / nuit","ja":"昼 / 夜","vi":"Ngày / đêm","th":"กลางวัน / กลางคืน"},"day / night":{"km":"ពណ៌យប់/ថ្ងៃ","en":"Day / night","zh":"日间/夜间","fr":"Jour / nuit","ja":"昼 / 夜","vi":"Ngày / đêm","th":"กลางวัน / กลางคืน"},"ភាសា":{"km":"ភាសា","en":"Language","zh":"语言","fr":"Langue","ja":"言語","vi":"Ngôn ngữ","th":"ภาษา"},"language":{"km":"ភាសា","en":"Language","zh":"语言","fr":"Langue","ja":"言語","vi":"Ngôn ngữ","th":"ภาษา"}};
  for (const [en,lo,my,ko] of [["Camera","ກ້ອງ","ကင်မရာ","카메라"],["360° Scan","ສະແກນ 360°","360° စကင်","360° 스캔"],["Home","ໜ້າຫຼັກ","ပင်မ","홈"],["History","ປະຫວັດ","မှတ်တမ်း","기록"],["Results","ຜົນລັບ","ရလဒ်များ","결과"],["Settings","ການຕັ້ງຄ່າ","ဆက်တင်များ","설정"],["Share","ແບ່ງປັນ","မျှဝေရန်","공유"],["Language","ພາສາ","ဘာသာစကား","언어"],["Open Camera","ເປີດກ້ອງ","ကင်မရာဖွင့်ရန်","카메라 열기"],["Choose from Gallery","ເລືອກຈາກຄັງຮູບ","ပြခန်းမှ ရွေးရန်","갤러리에서 선택"],["Take or choose a photo to start","ຖ່າຍ ຫຼື ເລືອກຮູບເພື່ອເລີ່ມ","စတင်ရန် ဓာတ်ပုံရိုက်ပါ သို့မဟုတ် ရွေးပါ","사진을 찍거나 선택하여 시작하세요"],["Send","ສົ່ງ","ပို့ရန်","보내기"],["Cancel","ຍົກເລີກ","မလုပ်တော့ပါ","취소"],["Stop","ຢຸດ","ရပ်ရန်","중지"],["Finish","ສຳເລັດ","ပြီးပါပြီ","완료"],["Accept","ຍອມຮັບ","လက်ခံရန်","수락"],["Decline","ປະຕິເສດ","ငြင်းပယ်ရန်","거절"],["Map","ແຜນທີ່","မြေပုံ","지도"],["Help","ຊ່ວຍເຫຼືອ","အကူအညီ","도움말"],["Add","ເພີ່ມ","ထည့်ရန်","추가"],["Clear","ລຶບລ້າງ","ရှင်းရန်","지우기"],["Sign out","ອອກຈາກລະບົບ","ထွက်ရန်","로그아웃"],["Sign in with Google","ເຂົ້າສູ່ລະບົບດ້ວຍ Google","Google ဖြင့် ဝင်ရန်","Google로 로그인"]]) { const k = en.toLowerCase(); MORE[k] = Object.assign(MORE[k] || {}, {lo,my,ko}); }
  const trx = s => {
    if (cur === "km" || cur === "en") return tr(s, cur);
    const lead = s.match(/^[\s\p{Extended_Pictographic}\u200d\ufe0f]*/u)[0], core = s.slice(lead.length).trim();
    const en = tr(core, "en"), key = x => x.replace(/\s+/g, " ").trim().toLowerCase();
    const r = [MORE[key(core)], MORE[key(en)]].find(x => x && x[cur]);
    return core && r && r[cur] ? lead + r[cur] + s.match(/\s*$/)[0] : tr(s, "en");
  };
  let cur = "km";
  try { const v = localStorage.getItem("cai:lang"); if (L.includes(v)) cur = v; } catch (e) {}
  const ATTR = ["placeholder", "title", "aria-label", "alt"];
  const textRec = new WeakMap(), attrRec = new WeakMap();
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };

  const doText = n => {
    const v = n.data, r = textRec.get(n);
    if (r && v === r.out) return;
    if (r) textRec.delete(n);
    const out = trx(v);
    if (out !== v) { textRec.set(n, { km: v, out }); n.data = out; }
  };
  const doAttr = (el, a) => {
    const v = el.getAttribute(a); if (v == null) return;
    const m = attrRec.get(el) || {}, r = m[a];
    if (r && v === r.out) return;
    if (r) delete m[a];
    {
      const out = trx(v);
      if (out !== v) { m[a] = { km: v, out }; attrRec.set(el, m); el.setAttribute(a, out); return; }
    }
    attrRec.set(el, m);
  };
  const undo = () => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const r = textRec.get(n); if (r) { n.data = r.km; textRec.delete(n); } }
    document.querySelectorAll(ATTR.map(a => "[" + a + "]").join(",")).forEach(el => {
      const m = attrRec.get(el); if (!m) return;
      for (const a in m) el.setAttribute(a, m[a].km);
      attrRec.delete(el);
    });
  };
  const walk = node => {
    if (!node) return;
    if (node.nodeType === 3) { if (!SKIP[node.parentNode && node.parentNode.nodeName]) doText(node); return; }
    if (node.nodeType !== 1 || SKIP[node.nodeName]) return;
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (!SKIP[n.parentNode.nodeName]) doText(n);
    const els = [node, ...node.querySelectorAll(ATTR.map(a => "[" + a + "]").join(","))];
    els.forEach(el => ATTR.forEach(a => { if (el.hasAttribute && el.hasAttribute(a)) doAttr(el, a); }));
  };

  const mo = new MutationObserver(list => {
    mo.disconnect();
    try {
      for (const m of list) {
        if (m.type === "childList") m.addedNodes.forEach(walk);
        else if (m.type === "characterData") { if (m.target.nodeType === 3) doText(m.target); }
        else if (m.type === "attributes") doAttr(m.target, m.attributeName);
      }
    } finally { watch(); }
  });
  const watch = () => mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });

  // confirm / alert / prompt are not in the page, so translate their text too
  ["alert", "confirm", "prompt"].forEach(k => {
    const f = root[k]; if (typeof f !== "function") return;
    root[k] = function (msg, ...a) { return f.call(root, trx(String(msg ?? "")), ...a); };
  });

  const TITLES = { bset: { km: "ការកំណត់", en: "Settings" }, bmoon: { km: "ពណ៌យប់/ថ្ងៃ", en: "Day / night" }, blang: { km: "ភាសា", en: "Language" } };
  function apply() {
    mo.disconnect();
    try {
      undo(); walk(document.body);
      for (const id in TITLES) { const e = document.getElementById(id); if (e) e.setAttribute("title", trx(TITLES[id].km)); }
      const b = document.getElementById("blang"); if (b) b.textContent = "🌐 " + NAME[cur];
      document.documentElement.lang = cur;
    } finally { watch(); }
    panel();
  }
  function set(l) {
    if (!L.includes(l)) return; cur = l;
    try { localStorage.setItem("cai:lang", l); } catch (e) {}
    apply(); window.dispatchEvent(new Event("cai:lang"));
  }
  // ?i18n=debug shows the Khmer that is still untranslated (copy it and send it to be added)
  let dbg = null;
  const panel = () => {
    if (!/[?&]i18n=debug/.test(location.search)) return;
    if (!dbg) { dbg = document.createElement("textarea"); dbg.readOnly = true; dbg.style.cssText = "position:fixed;left:0;right:0;bottom:70px;height:90px;z-index:99999;font-size:11px;opacity:.92"; document.body.appendChild(dbg); setInterval(panel, 2000); }
    dbg.value = cur === "km" ? "English still shown in km (" + missEn.size + "):\n" + [...missEn].join("\n") : "Khmer still shown in en (" + missing.size + "):\n" + [...missing].join("\n");
  };
  function mount() {
    const m = document.getElementById("bmoon");
    if (m && !document.getElementById("blang")) {
      const b = document.createElement("button"); b.id = "blang"; b.style.cssText = "width:auto;padding:0 8px;font-size:12px";
      b.onclick = () => set(L[(L.indexOf(cur) + 1) % L.length]);
      m.parentNode.insertBefore(b, m);
    }
    apply();
  }
  Object.assign(api, { set, get: () => cur, apply, langs: L });
  root.__i18n = api;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})(typeof window !== "undefined" ? window : globalThis);
