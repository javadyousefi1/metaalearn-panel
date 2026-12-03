import { useMutation } from '@tanstack/react-query';
import { httpService } from '@/services';
import { message } from 'antd';
import { cookieUtils } from '@/lib/cookies';

interface ExchangeTokenResponse {
  token: string;
}

const fetchUserToken = async (userId: string) => {
  const response = await httpService.put<ExchangeTokenResponse>(
    `https://api.metaalearn.com/Management/ExchangeToken/${userId}`
  );
  return response.data;
};

/**
 * useExchangeToken Hook - Exchange user token and copy to clipboard
 */
export const useExchangeToken = () => {
  const exchangeTokenMutation = useMutation({
    mutationFn: fetchUserToken,
    onSuccess: async (data) => {
      try {
        // Copy token to clipboard
        await navigator.clipboard.writeText(data.token);
        message.success('توکن با موفقیت کپی شد');
      } catch (error) {
        message.error('خطا در کپی کردن توکن');
      }
    },
    onError: () => {
        message.error('خطا در دریافت توکن');
    },
  });

  // Login as user: replace the access token cookie with the user's token and reload
  const loginAsUserMutation = useMutation({
    mutationFn: fetchUserToken,
    onSuccess: (data) => {
      if (!data?.token) {
        message.error('توکن دریافت نشد');
        return;
      }
      cookieUtils.setAccessToken(data.token);
      message.success('ورود به جای کاربر انجام شد');
      window.location.reload();
    },
    onError: () => {
      message.error('خطا در دریافت توکن');
    },
  });

  return {
    exchangeToken: exchangeTokenMutation.mutateAsync,
    isExchanging: exchangeTokenMutation.isPending,
    loginAsUser: loginAsUserMutation.mutate,
    isLoggingInAsUser: loginAsUserMutation.isPending,
  };
};
