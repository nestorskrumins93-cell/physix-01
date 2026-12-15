<?php

return [
    // ADMIN_EMAIL var saturēt vairākus e-pastus, atdalītus ar komatu
    'admini' => array_values(array_filter(array_map(
        fn ($e) => strtolower(trim($e)),
        explode(',', env('ADMIN_EMAIL', 'nestorsgames1337@gmail.com'))
    ))),
];
