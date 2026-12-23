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

  const L = ["km", "en"], NAME = { km: "ខ្មែរ", en: "EN" };
  let cur = "km";
  try { const v = localStorage.getItem("cai:lang"); if (L.includes(v)) cur = v; } catch (e) {}
  const ATTR = ["placeholder", "title", "aria-label", "alt"];
  const textRec = new WeakMap(), attrRec = new WeakMap();
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };

  const doText = n => {
    const v = n.data, r = textRec.get(n);
    if (r && v === r.out) return;
    if (r) textRec.delete(n);
    const out = tr(v, cur);
    if (out !== v) { textRec.set(n, { km: v, out }); n.data = out; }
  };
  const doAttr = (el, a) => {
    const v = el.getAttribute(a); if (v == null) return;
    const m = attrRec.get(el) || {}, r = m[a];
    if (r && v === r.out) return;
    if (r) delete m[a];
    {
      const out = tr(v, cur);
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
    root[k] = function (msg, ...a) { return f.call(root, tr(msg == null ? "" : msg, cur), ...a); };
  });

  const TITLES = { bset: { km: "ការកំណត់", en: "Settings" }, bmoon: { km: "ពណ៌យប់/ថ្ងៃ", en: "Day / night" }, blang: { km: "ភាសា", en: "Language" } };
  function apply() {
    mo.disconnect();
    try {
      undo(); walk(document.body);
      for (const id in TITLES) { const e = document.getElementById(id); if (e) e.setAttribute("title", TITLES[id][cur]); }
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
