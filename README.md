# Online pizza ordering shop - React Pizza

## Stack:
- ReactJS + Hooks
- React Router
- Redux/Toolkit
- Redux thunk
- Axios (pizza API)
- React Toastify notifications
- Firebase Realtime Database
- Azerbaijani, English and Russian UI localization
- classnames

The language preference and cart are stored in the browser's localStorage.
Pizza cards calculate the selected size price and keep dough/size variants as
separate cart items. Cart totals are recalculated when the cart is restored;
the backend calculates the final order total from its current prices.
Pizza API requests use the Axios service in `src/api/axiosService.js` and
connect to `http://localhost:5000/api` by default.

Set `REACT_APP_API_URL` to the backend origin (without `/api`), for example
`https://your-backend.onrender.com`. Set it in Vercel's environment variables
and redeploy so it is included in the frontend build. API requests use
`REACT_APP_API_URL/api`, and relative pizza image paths such as `/img/pizza.jpg`
use the same backend origin. Absolute image URLs remain unchanged. The backend
must serve the image files at those paths.

Checkout uses `POST /api/orders` and the backend's token-protected
`POST /api/orders/:id/fake-pay` endpoint. This is a demo only: no real
payment is made or real card information collected. Cash payment is not supported
by the current backend. The active demo payment information is kept in the
current browser navigation session.
The cart is cleared of ordered quantities only after a successful demo payment.
Checkout requires registration or login and a demo card. Authentication uses a
bearer token kept in sessionStorage for the current browser tab. Use only the
test card 4242 4242 4242 4242, a future expiry and a dummy three-digit CVV;
never enter real card details. Card details are not stored by the frontend.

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
