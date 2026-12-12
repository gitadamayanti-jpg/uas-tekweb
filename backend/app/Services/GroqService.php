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

        $maksPercobaan = 2;

        for ($percobaan = 1; $percobaan <= $maksPercobaan; $percobaan++) {
            $response = Http::withToken($apiKey)
                ->acceptJson()
                ->connectTimeout(10)
                ->timeout(30)
                ->post($url, [
                    'model' => $model,
                    'messages' => $messages,
                    'temperature' => 0.3,
                    'max_tokens' => 1500,

                    // Meminta respons dalam format JSON.
                    'response_format' => [
                        'type' => 'json_object',
                    ],
                ]);

            // Batas token per menit Groq tercapai: tunggu lalu coba lagi.
            if ($response->status() === 429 && $percobaan < $maksPercobaan) {
                $pesan = (string) $response->json('error.message', '');

                $tunggu = preg_match('/try again in ([\d.]+)s/i', $pesan, $cocok)
                    ? (float) $cocok[1]
                    : 5;

               usleep((int) (min($tunggu + 1, 5) * 1000000));

                continue;
            }

            break;
        }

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