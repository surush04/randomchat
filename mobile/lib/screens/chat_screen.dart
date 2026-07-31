import 'package:flutter/material.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;
import 'package:randomchat/l10n/app_localizations.dart';
import 'package:randomchat/l10n/locale_service.dart';
import 'package:randomchat/services/auth_service.dart';
import 'package:randomchat/services/config.dart';
import 'package:randomchat/widgets/filter_section.dart';
import 'package:randomchat/widgets/language_switcher.dart';
import 'login_screen.dart';

enum ChatStatus { idle, searching, connected, partnerLeft }

enum MessageStatus { sent, seen }

class ChatMessage {
  final String? id;
  final String text;
  final String from;
  final bool isMine;
  final bool isSystem;
  final MessageStatus? status;

  ChatMessage({
    this.id,
    required this.text,
    required this.from,
    this.isMine = false,
    this.isSystem = false,
    this.status,
  });

  ChatMessage copyWith({MessageStatus? status}) {
    return ChatMessage(
      id: id,
      text: text,
      from: from,
      isMine: isMine,
      isSystem: isSystem,
      status: status ?? this.status,
    );
  }
}

class ChatScreen extends StatefulWidget {
  final AuthData auth;

  const ChatScreen({super.key, required this.auth});

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  late AuthData _auth;
  io.Socket? _socket;
  ChatStatus _status = ChatStatus.idle;
  String _partnerName = '';
  String _partnerId = '';
  String _moderationNotice = '';
  final List<ChatMessage> _messages = [];
  final _inputController = TextEditingController();

  L10n get _l10n => L10n.of(LocaleService.instance.language);

  @override
  void initState() {
    super.initState();
    _auth = widget.auth;
    _connectSocket();
  }

  void _connectSocket() {
    _socket = io.io(
      apiBaseUrl,
      io.OptionBuilder()
          .setTransports(['websocket'])
          .setAuth({'token': _auth.token})
          .enableAutoConnect()
          .build(),
    );

    _socket!.on('searching', (_) {
      setState(() {
        _status = ChatStatus.searching;
        _partnerName = '';
        _messages.clear();
      });
    });

    _socket!.on('matched', (data) {
      final partner = data['partner'];
      final partnerName = partner['displayName'] as String;
      final partnerId = partner['id'] as String? ?? '';
      setState(() {
        _status = ChatStatus.connected;
        _partnerName = partnerName;
        _partnerId = partnerId;
        _moderationNotice = '';
        _messages.clear();
        _messages.add(ChatMessage(
          text: _l10n.matchedWith(partnerName),
          from: 'system',
          isSystem: true,
        ));
      });
    });

    _socket!.on('message_sent', (data) {
      setState(() {
        _messages.add(ChatMessage(
          id: data['id'] as String?,
          text: data['text'],
          from: _auth.displayName,
          isMine: true,
          status: MessageStatus.sent,
        ));
      });
    });

    _socket!.on('message_read', (data) {
      final messageId = data['messageId'] as String?;
      if (messageId == null) return;
      setState(() {
        for (var i = 0; i < _messages.length; i++) {
          if (_messages[i].id == messageId) {
            _messages[i] = _messages[i].copyWith(status: MessageStatus.seen);
            break;
          }
        }
      });
    });

    _socket!.on('moderation_error', (data) {
      final warningCount = data['punishment']?['warningCount'] as int? ?? 0;
      setState(() {
        _moderationNotice = warningCount == 1
            ? _l10n.moderationWarning
            : _l10n.moderationViolation;
      });
    });

    _socket!.on('report_sent', (_) {
      setState(() => _moderationNotice = _l10n.reportSent);
    });

    _socket!.on('message', (data) {
      final messageId = data['id'] as String?;
      setState(() {
        _messages.add(ChatMessage(
          id: messageId,
          text: data['text'],
          from: data['from'],
        ));
      });
      if (messageId != null) {
        _socket?.emit('message_seen', {'messageId': messageId});
      }
    });

    _socket!.on('partner_left', (_) {
      setState(() {
        _status = ChatStatus.partnerLeft;
        _messages.add(ChatMessage(
          text: _l10n.partnerLeft,
          from: 'system',
          isSystem: true,
        ));
      });
    });

    _socket!.on('partner_disconnected', (_) {
      setState(() {
        _status = ChatStatus.partnerLeft;
        _messages.add(ChatMessage(
          text: _l10n.partnerDisconnected,
          from: 'system',
          isSystem: true,
        ));
      });
    });
  }

  void _startSearch() {
    _socket?.emit('find_partner');
    setState(() => _status = ChatStatus.searching);
  }

  void _nextPartner() {
    _socket?.emit('next_partner');
    setState(() {
      _status = ChatStatus.searching;
      _messages.clear();
    });
  }

  void _stopSearch() {
    _socket?.emit('stop_search');
    setState(() {
      _status = ChatStatus.idle;
      _messages.clear();
      _partnerName = '';
    });
  }

  void _sendMessage() {
    final text = _inputController.text.trim();
    if (text.isEmpty || _status != ChatStatus.connected) return;

    _socket?.emit('send_message', {'text': text});
    _inputController.clear();
  }

  Future<void> _reportPartner(L10n l10n) async {
    if (_partnerId.isEmpty) return;
    final reason = await showDialog<String>(
      context: context,
      builder: (ctx) {
        final controller = TextEditingController();
        return AlertDialog(
          title: Text(l10n.reportUser),
          content: TextField(
            controller: controller,
            decoration: InputDecoration(hintText: l10n.reportReason),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(''),
              child: Text(l10n.cancel),
            ),
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(controller.text.trim()),
              child: Text(l10n.reportUser),
            ),
          ],
        );
      },
    );
    if (reason == null) return;
    _socket?.emit('report_partner', {'reason': reason});
  }

  Future<void> _logout(L10n l10n) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(l10n.logout),
        content: Text(l10n.logoutConfirm),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: Text(l10n.cancel),
          ),
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            child: Text(l10n.logout),
          ),
        ],
      ),
    );

    if (confirmed != true) return;

    _socket?.disconnect();
    await AuthService.logout();
    if (!mounted) return;
    Navigator.of(context).pushAndRemoveUntil(
      MaterialPageRoute(builder: (_) => const LoginScreen()),
      (_) => false,
    );
  }

  void _showHiddenMenu(L10n l10n) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: const Color(0xFF1E293B),
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (ctx) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.logout, color: Colors.redAccent),
              title: Text(l10n.logout, style: const TextStyle(color: Colors.redAccent)),
              onTap: () {
                Navigator.of(ctx).pop();
                _logout(l10n);
              },
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: LocaleService.instance,
      builder: (context, _) {
        final l10n = L10n.of(LocaleService.instance.language);

        return Scaffold(
          appBar: AppBar(
            title: GestureDetector(
              onLongPress: () => _showHiddenMenu(l10n),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(l10n.appName, style: const TextStyle(fontSize: 18)),
                  Text(
                    _auth.displayName,
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.normal),
                  ),
                ],
              ),
            ),
          ),
          body: _buildBody(l10n),
          bottomNavigationBar: SafeArea(
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    l10n.logoutHint,
                    style: TextStyle(color: Colors.grey[600], fontSize: 11),
                  ),
                  const SizedBox(height: 8),
                  const LanguageSwitcher(),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildBody(L10n l10n) {
    switch (_status) {
      case ChatStatus.idle:
        return SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              FilterSection(
                auth: _auth,
                l10n: l10n,
                onUpdate: (auth) => setState(() => _auth = auth),
              ),
              Text(
                l10n.welcome,
                style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 12),
              Text(
                l10n.welcomeDesc,
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.grey[400]),
              ),
              const SizedBox(height: 32),
              FilledButton.icon(
                onPressed: _startSearch,
                icon: const Icon(Icons.search),
                label: Text(l10n.startSearch),
              ),
            ],
          ),
        );

      case ChatStatus.searching:
        return SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              FilterSection(
                auth: _auth,
                l10n: l10n,
                onUpdate: (auth) => setState(() => _auth = auth),
                disabled: true,
              ),
              const SizedBox(height: 20),
              const CircularProgressIndicator(),
              const SizedBox(height: 20),
              Text(l10n.searching),
              const SizedBox(height: 24),
              OutlinedButton(
                onPressed: _stopSearch,
                child: Text(l10n.cancel),
              ),
            ],
          ),
        );

      case ChatStatus.connected:
      case ChatStatus.partnerLeft:
        return Column(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              color: const Color(0xFF1E293B),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      _status == ChatStatus.connected
                          ? l10n.chatWith(_partnerName)
                          : l10n.partnerLeft,
                    ),
                  ),
                  TextButton(onPressed: _nextPartner, child: Text(l10n.next)),
                  TextButton(onPressed: _stopSearch, child: Text(l10n.stop)),
                  if (_status == ChatStatus.connected)
                    TextButton(
                      onPressed: () => _reportPartner(l10n),
                      child: Text(l10n.reportUser),
                    ),
                ],
              ),
            ),
            if (_moderationNotice.isNotEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                color: Colors.orange.withValues(alpha: 0.15),
                child: Text(
                  _moderationNotice,
                  style: const TextStyle(color: Colors.orangeAccent, fontSize: 13),
                  textAlign: TextAlign.center,
                ),
              ),
            Expanded(
              child: ListView.builder(
                reverse: true,
                padding: const EdgeInsets.all(16),
                itemCount: _messages.length,
                itemBuilder: (context, index) {
                  final msg = _messages[_messages.length - 1 - index];
                  if (msg.isSystem) {
                    return Center(
                      child: Container(
                        margin: const EdgeInsets.symmetric(vertical: 6),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: const Color(0xFF6366F1).withValues(alpha: 0.2),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(msg.text, style: const TextStyle(fontSize: 13)),
                      ),
                    );
                  }

                  return Align(
                    alignment: msg.isMine ? Alignment.centerRight : Alignment.centerLeft,
                    child: Container(
                      margin: const EdgeInsets.symmetric(vertical: 4),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      constraints: BoxConstraints(
                        maxWidth: MediaQuery.of(context).size.width * 0.75,
                      ),
                      decoration: BoxDecoration(
                        color: msg.isMine
                            ? const Color(0xFF6366F1)
                            : const Color(0xFF1E293B),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          if (!msg.isMine)
                            Text(
                              msg.from,
                              style: TextStyle(fontSize: 11, color: Colors.grey[400]),
                            ),
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Flexible(child: Text(msg.text)),
                              if (msg.isMine && msg.status != null) ...[
                                const SizedBox(width: 6),
                                Text(
                                  msg.status == MessageStatus.seen ? '✓✓' : '✓',
                                  style: TextStyle(
                                    fontSize: 11,
                                    color: msg.status == MessageStatus.seen
                                        ? Colors.lightBlueAccent
                                        : Colors.white70,
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
            if (_status == ChatStatus.connected)
              Padding(
                padding: const EdgeInsets.all(12),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _inputController,
                        decoration: InputDecoration(
                          hintText: l10n.messagePlaceholder,
                          border: const OutlineInputBorder(),
                        ),
                        onSubmitted: (_) => _sendMessage(),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.filled(
                      onPressed: _sendMessage,
                      icon: const Icon(Icons.send),
                    ),
                  ],
                ),
              ),
          ],
        );
    }
  }

  @override
  void dispose() {
    _socket?.disconnect();
    _inputController.dispose();
    super.dispose();
  }
}
