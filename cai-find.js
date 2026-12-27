
/*gps-note*/
;(()=>{const T={
km:"GPS ក្នុងរូប = កន្លែងដែលថតរូប មិនមែនទីតាំងពិតរបស់វត្ថុនីមួយៗ ។ Android/Chrome ច្រើនតែលុប GPS ពីរូបដែលជ្រើស ឬថតតាម browser ។ ទីតាំងឧបករណ៍/ដោយដៃមិនមែនជា GPS របស់រូបទេ ។ ផែនទី និងឈ្មោះទីកន្លែងផ្ញើកូអរដោនេទៅ OpenStreetMap តែពេលអ្នកចុច ។",
en:"Photo GPS = where the photo was taken, not the real location of each object. Android/Chrome often removes GPS from photos you pick or take through the browser. Device/manual location is not the photo's GPS. Map and place name send coordinates to OpenStreetMap only when you tap.",
zh:"照片 GPS = 拍摄照片的地点，并非每个物体的实际位置。Android/Chrome 常会删除所选或通过浏览器拍摄照片的 GPS。设备位置或手动位置不是照片的 GPS。只有点击时，地图和地名功能才会把坐标发送给 OpenStreetMap。",
fr:"GPS de la photo = lieu de la prise de vue, pas la position réelle de chaque objet. Android/Chrome supprime souvent le GPS des photos choisies ou prises via le navigateur. La position de l'appareil ou saisie à la main n'est pas le GPS de la photo. La carte et le nom du lieu envoient les coordonnées à OpenStreetMap seulement quand vous touchez.",
ja:"写真のGPS＝撮影した場所であり、各物体の実際の位置ではありません。Android/Chromeは、選択した写真やブラウザで撮影した写真のGPSを削除することがよくあります。端末や手入力の位置は写真のGPSではありません。地図と地名は、タップした時だけ座標をOpenStreetMapに送信します。",
vi:"GPS của ảnh = nơi chụp ảnh, không phải vị trí thật của từng vật. Android/Chrome thường xóa GPS của ảnh được chọn hoặc chụp qua trình duyệt. Vị trí thiết bị hoặc nhập tay không phải GPS của ảnh. Bản đồ và tên địa điểm chỉ gửi tọa độ đến OpenStreetMap khi bạn chạm.",
th:"GPS ของรูป = สถานที่ถ่ายรูป ไม่ใช่ตำแหน่งจริงของวัตถุแต่ละชิ้น Android/Chrome มักลบ GPS จากรูปที่เลือกหรือถ่ายผ่านเบราว์เซอร์ ตำแหน่งอุปกรณ์หรือที่พิมพ์เองไม่ใช่ GPS ของรูป แผนที่และชื่อสถานที่จะส่งพิกัดไป OpenStreetMap เมื่อคุณแตะเท่านั้น",
lo:"GPS ຂອງຮູບ = ບ່ອນທີ່ຖ່າຍຮູບ ບໍ່ແມ່ນຕຳແໜ່ງຈິງຂອງວັດຖຸແຕ່ລະອັນ. Android/Chrome ມັກລຶບ GPS ອອກຈາກຮູບທີ່ເລືອກ ຫຼືຖ່າຍຜ່ານ browser. ຕຳແໜ່ງອຸປະກອນ ຫຼືທີ່ພິມເອງ ບໍ່ແມ່ນ GPS ຂອງຮູບ. ແຜນທີ່ ແລະຊື່ສະຖານທີ່ ສົ່ງພິກັດໄປ OpenStreetMap ສະເພາະເມື່ອທ່ານກົດ.",
my:"ဓာတ်ပုံ GPS = ဓာတ်ပုံရိုက်ခဲ့သောနေရာဖြစ်ပြီး ပစ္စည်းတစ်ခုချင်း၏ တည်နေရာအစစ် မဟုတ်ပါ။ Android/Chrome သည် ရွေးထားသော သို့မဟုတ် browser ဖြင့်ရိုက်သော ဓာတ်ပုံမှ GPS ကို မကြာခဏ ဖျက်တတ်သည်။ စက် သို့မဟုတ် ကိုယ်တိုင်ထည့်သော တည်နေရာသည် ဓာတ်ပုံ၏ GPS မဟုတ်ပါ။ မြေပုံနှင့် နေရာအမည်သည် သင်နှိပ်မှသာ ကိုဩဒိနိတ်ကို OpenStreetMap သို့ ပို့သည်။",
ko:"사진 GPS = 사진을 촬영한 장소이며 각 물체의 실제 위치가 아닙니다. Android/Chrome은 선택하거나 브라우저로 촬영한 사진의 GPS를 자주 삭제합니다. 기기 위치나 직접 입력한 위치는 사진의 GPS가 아닙니다. 지도와 장소 이름은 누를 때만 좌표를 OpenStreetMap으로 보냅니다."};
let el=null;
const set=()=>{el=el&&el.isConnected?el:[...document.querySelectorAll('#v-gps .mu')].find(d=>!d.children.length&&d.textContent.includes('Android')&&d.textContent.includes('OpenStreetMap'));
 if(!el)return;let l='km';try{l=localStorage.getItem('cai:lang')||'km'}catch(e){}
 const t=T[l]||T.en;if(el.textContent!==t)el.textContent=t};
addEventListener('cai:lang',()=>setTimeout(set,0));setTimeout(set,300);setTimeout(set,1500)})();
