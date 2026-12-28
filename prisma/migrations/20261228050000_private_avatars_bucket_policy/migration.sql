DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM storage.buckets
        WHERE id = 'avatars'
          AND public IS FALSE
          AND file_size_limit = 5242880
    ) THEN
        RAISE EXCEPTION 'The avatars Storage bucket must exist, be private, and have a 5 MiB file-size limit before applying policies.';
    END IF;
END $$;

CREATE POLICY aurevia_avatars_block_client_access
ON storage.objects
AS RESTRICTIVE
FOR ALL
TO anon, authenticated
USING (bucket_id <> 'avatars')
WITH CHECK (bucket_id <> 'avatars');
