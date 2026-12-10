<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class GroqService
{
    public function chat(array $messages): string
    {
        $apiKey = config('services.groq.key');
        $url = config('services.groq.url');
        $model = config('services.groq.model');

        if (!$apiKey) {
            throw new RuntimeException('Groq API Key belum dikonfigurasi.');
        }

        $response = Http::withToken($apiKey)
            ->acceptJson()
            ->timeout(90)
            ->post($url, [
                'model' => $model,
                'messages' => $messages,
                'temperature' => 0.3,
                'max_tokens' => 4000,

                // Meminta respons dalam format JSON.
                'response_format' => [
                    'type' => 'json_object',
                ],
            ]);

        if ($response->failed()) {
            throw new RuntimeException(
                'Groq API gagal memberikan respons. HTTP Status: ' .
                $response->status() .
                '. Detail: ' .
                $response->json('error.message', 'Tidak ada detail error.')
            );
        }

        $content = $response->json('choices.0.message.content');

        if (!is_string($content) || trim($content) === '') {
            throw new RuntimeException(
                'Respons Groq kosong atau tidak valid.'
            );
        }

        return trim($content);
    }
}