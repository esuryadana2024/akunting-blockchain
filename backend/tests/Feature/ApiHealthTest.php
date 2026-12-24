<?php

namespace Tests\Feature;

use Tests\TestCase;

class ApiHealthTest extends TestCase
{
    public function test_api_health_returns_json(): void
    {
        $this->get('/api/health')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/json')
            ->assertJsonPath('status', 'ok');
    }
}
