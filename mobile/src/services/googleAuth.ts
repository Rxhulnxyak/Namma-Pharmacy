import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

export const useGoogleAuth = () => {
  const redirectUri = AuthSession.makeRedirectUri({
    useProxy: true,
  });

  console.log('Redirect URI being used:', redirectUri);

  const [request, response, promptAsync] =
    Google.useAuthRequest(
      {
        clientId: '737206729804-rs4g23rro05mu02jomuqr0h8rv5nt7dr.apps.googleusercontent.com',
        // Use clientId not webClientId when using proxy
      },
      {
        authorizationEndpoint:
          'https://accounts.google.com/o/oauth2/v2/auth',
      }
    );

  return { request, response, promptAsync };
};

export const fetchGoogleUserInfo = async (accessToken: string) => {
  const res = await fetch(
    'https://www.googleapis.com/userinfo/v2/me',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  return res.json();
};
