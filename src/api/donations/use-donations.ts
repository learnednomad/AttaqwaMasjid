import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Donation, DonationCampaign } from '@/types';

import { client } from '../common/client';

interface CampaignsResponse {
  campaigns: DonationCampaign[];
  total: number;
  page: number;
  limit: number;
}

interface DonationsResponse {
  donations: Donation[];
  total: number;
  page: number;
  limit: number;
}

interface CampaignFilters {
  type?: 'zakat' | 'sadaqah' | 'masjid' | 'special';
  active?: boolean;
  page?: number;
  limit?: number;
}

interface CreateDonationParams {
  campaignId?: string;
  amount: number;
  type: 'zakat' | 'sadaqah' | 'general';
  anonymous?: boolean;
  message?: string;
  paymentMethod: 'card' | 'bank' | 'cash';
}

// Fetch campaigns
const fetchCampaigns = async (
  filters?: CampaignFilters
): Promise<CampaignsResponse> => {
  const { data } = await client.get('/donations/campaigns', {
    params: filters,
  });
  return {
    campaigns: data.data.campaigns,
    total: data.data.total,
    page: data.data.page,
    limit: data.data.limit,
  };
};

// Fetch single campaign
const fetchCampaign = async (id: string): Promise<DonationCampaign> => {
  const { data } = await client.get(`/donations/campaigns/${id}`);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Create donation
const createDonation = async (
  donation: CreateDonationParams
): Promise<Donation> => {
  const { data } = await client.post('/donations', donation);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Get user's donations
const fetchUserDonations = async (): Promise<DonationsResponse> => {
  const { data } = await client.get('/donations/my-donations');
  return {
    donations: data.data,
    total: data.pagination.total,
    page: data.pagination.page,
    limit: data.pagination.limit,
  };
};

// Create campaign (admin only)
const createCampaign = async (
  campaign: Omit<DonationCampaign, 'id' | 'createdAt' | 'updatedAt'>
): Promise<DonationCampaign> => {
  const { data } = await client.post('/donations/campaigns', campaign);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Update campaign (admin only)
const updateCampaign = async ({
  id,
  ...updates
}: Partial<DonationCampaign> & { id: string }): Promise<DonationCampaign> => {
  const { data } = await client.put(`/donations/campaigns/${id}`, updates);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Delete campaign (admin only)
const deleteCampaign = async (id: string): Promise<void> => {
  await client.delete(`/donations/campaigns/${id}`);
};

// Calculate Zakat
interface ZakatCalculation {
  gold: number;
  silver: number;
  cash: number;
  investments: number;
  debts: number;
}

const calculateZakat = async (
  assets: ZakatCalculation
): Promise<{ total: number; breakdown: Record<string, number> }> => {
  const { data } = await client.post('/donations/calculate-zakat', assets);
  return data.data; // API returns { data: {actual_data}, success: true }
};

// Hooks
export const useCampaigns = (filters?: CampaignFilters) => {
  return useQuery({
    queryKey: ['donation-campaigns', filters],
    queryFn: () => fetchCampaigns(filters),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};

export const useCampaign = (id: string) => {
  return useQuery({
    queryKey: ['donation-campaign', id],
    queryFn: () => fetchCampaign(id),
    enabled: !!id,
  });
};

export const useCreateDonation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDonation,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['donation-campaigns'] });
      if (data.campaignId) {
        queryClient.invalidateQueries({
          queryKey: ['donation-campaign', data.campaignId],
        });
      }
      queryClient.invalidateQueries({ queryKey: ['user-donations'] });
    },
  });
};

export const useUserDonations = () => {
  return useQuery({
    queryKey: ['user-donations'],
    queryFn: fetchUserDonations,
  });
};

export const useCreateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['donation-campaigns'] });
    },
  });
};

export const useUpdateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCampaign,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['donation-campaigns'] });
      queryClient.invalidateQueries({
        queryKey: ['donation-campaign', data.id],
      });
    },
  });
};

export const useDeleteCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCampaign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['donation-campaigns'] });
    },
  });
};

export const useCalculateZakat = () => {
  return useMutation({
    mutationFn: calculateZakat,
  });
};
