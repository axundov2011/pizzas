# Online pizza ordering shop - React Pizza

## Stack:
- ReactJS + Hooks
- React Router
- Redux/Toolkit
- Redux thunk
- Firebase Realtime Database
- Azerbaijani, English and Russian UI localization
- classnames

The language preference is stored in the browser. Pizza cards calculate the
selected size price and keep dough/size variants as separate cart items.

## Firebase quraşdırılması və deploy

1. Firebase Console-da `pizza-6efca` layihəsinin Realtime Database və Web App hissələrinin yaradıldığını yoxlayın.
2. PowerShell-də `Copy-Item .env.example .env.local` işlədin və Firebase Web App konfiqurasiyasındakı `apiKey`, `appId` və Database URL dəyərlərini yoxlayın. `.env.local` Git-ə göndərilmir.
3. Realtime Database-də `src/assets/Pizza.json` faylını **Import JSON** ilə database root-a import edin. Fayl `pizzas` düyününü və bütün menyunu yaradır.
4. Firebase CLI-ni quraşdırın, daxil olun və Hosting + database rules-i deploy edin:

   ```powershell
   npm install -g firebase-tools
   firebase login
   firebase deploy
   ```

`firebase.json` hosting build-i avtomatik yaradır və React Router üçün URL rewrite qurur. `database.rules.json` menyuya açıq oxu, yazmağa isə icazə vermir. Pizza şəkilləri `public/` qovluğunda olduğuna görə ayrıca Storage xidməti tələb etmir.
