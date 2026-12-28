CREATE POLICY aurevia_available_private_buckets_block_client_access
ON storage.objects
AS RESTRICTIVE
FOR ALL
TO anon, authenticated
USING (
    bucket_id NOT IN (
        'avatars',
        'kyc-documents',
        'kyc-selfies',
        'proof-of-address',
        'deposit-proofs',
        'withdrawal-documents',
        'user-documents',
        'admin-documents'
    )
)
WITH CHECK (
    bucket_id NOT IN (
        'avatars',
        'kyc-documents',
        'kyc-selfies',
        'proof-of-address',
        'deposit-proofs',
        'withdrawal-documents',
        'user-documents',
        'admin-documents'
    )
);
