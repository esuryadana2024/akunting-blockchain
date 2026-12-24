<?php

namespace App\Support;

use JsonException;
use LengthException;
use Symfony\Component\Process\Exception\ExceptionInterface as ProcessException;
use Symfony\Component\Process\Process;

class SiaEngine
{
    private const MAX_INPUT_BYTES = 32 * 1024 * 1024;

    private const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;

    private const MAX_ERROR_BYTES = 64 * 1024;

    public function run(array $message): array
    {
        $binary = config('sia.node_binary');
        $entry = storage_path('app/private/sia-engine.cjs');
        if (! is_string($binary) || $binary === '' || ! is_file($entry) || ! is_readable($entry)) {
            return $this->unavailable();
        }

        $process = null;
        try {
            $input = json_encode($message, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            if (strlen($input) > self::MAX_INPUT_BYTES) {
                return ['status' => 413, 'body' => ['message' => 'Data terlalu besar untuk diproses.']];
            }

            $output = '';
            $errorBytes = 0;
            $exceededLimit = false;
            $process = new Process([$binary, $entry], base_path(), [
                'TZ' => config('sia.timezone'),
            ], $input, 10);
            $process->disableOutput();
            $code = $process->run(function (string $type, string $data) use (&$output, &$errorBytes, &$exceededLimit): void {
                if ($exceededLimit) {
                    return;
                }
                if ($type === Process::OUT) {
                    $output .= $data;
                } else {
                    $errorBytes += strlen($data);
                }
                if (strlen($output) > self::MAX_OUTPUT_BYTES || $errorBytes > self::MAX_ERROR_BYTES) {
                    $exceededLimit = true;
                    throw new LengthException;
                }
            });
            if ($code !== 0) {
                return $this->unavailable();
            }

            $result = json_decode($output, true, flags: JSON_THROW_ON_ERROR);
            if (! is_int($result['status'] ?? null) || $result['status'] < 200 || $result['status'] > 599
                || ! is_array($result['body'] ?? null)
                || (isset($result['state']) && ! is_array($result['state']))
                || (isset($result['csv']) && ! is_string($result['csv']))) {
                return $this->unavailable();
            }

            return $result;
        } catch (ProcessException|JsonException|LengthException) {
            return $this->unavailable();
        } finally {
            $process?->stop(0);
        }
    }

    private function unavailable(): array
    {
        return ['status' => 503, 'body' => ['message' => 'Layanan akuntansi belum tersedia.']];
    }
}
