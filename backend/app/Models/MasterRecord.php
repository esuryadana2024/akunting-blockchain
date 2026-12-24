<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class MasterRecord extends Model
{
    protected $keyType = 'string';

    public $incrementing = false;

    protected function casts(): array
    {
        return [
            'values' => 'array',
            'lines' => 'array',
            'system' => 'boolean',
        ];
    }

    public static function inResource(string $resource): Builder
    {
        return static::query()->where('resource', $resource);
    }

    public function details(): array
    {
        return [
            'id' => $this->id,
            'values' => $this->values,
            'lines' => $this->lines,
        ];
    }
}
